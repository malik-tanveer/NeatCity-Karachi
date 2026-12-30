import base64
import io
import json
import logging
from typing import Any
from urllib.parse import urlparse

import httpx
from fastapi import APIRouter, HTTPException, UploadFile, status
from PIL import Image, UnidentifiedImageError

from app.auth import CurrentUser, assert_district_access, audit
from app.core.config import settings
from app.core.firebase import db
from app.routers.files import load_image_bytes
from app.schemas import AssistantChatRequest
from app.services import get_or_404, utc_now

router = APIRouter(prefix='/ai', tags=['AI waste detection and recycling'])
log = logging.getLogger(__name__)
ALLOWED_MIME = {'JPEG': 'image/jpeg', 'PNG': 'image/png', 'WEBP': 'image/webp'}


def validate_image(content: bytes, declared_type: str) -> str:
    if not content or len(content) > settings.max_upload_bytes:
        raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, f'Images must be smaller than {settings.max_upload_bytes // (1024 * 1024)} MB.')
    try:
        image = Image.open(io.BytesIO(content))
        image.verify()
        image_format = image.format
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as exc:
        raise HTTPException(status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, 'Upload a valid JPEG, PNG, or WebP image.') from exc
    actual_type = ALLOWED_MIME.get(str(image_format))
    if not actual_type or (declared_type and declared_type != actual_type):
        raise HTTPException(status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, 'Upload a valid JPEG, PNG, or WebP image with a matching content type.')
    return actual_type


WASTE_REST_PROMPT = """Analyze the actual contents of this image for a smart city waste management app.
Rules:
- Identify only clearly visible objects. Group identical items. Never guess hidden items or use filenames.
- Return EXACTLY one valid JSON object matching:
{
  "image_status": "waste_detected" | "no_waste_detected",
  "items": [
    {
      "waste_name": "string",
      "category": "plastic"|"paper"|"cardboard"|"glass"|"metal"|"organic"|"electronic"|"textile"|"mixed_waste"|"other"|"unknown",
      "material_type": "string",
      "recyclable": true|false,
      "recycling_classification": "Recyclable"|"Non-Recyclable"|"Conditionally Recyclable",
      "disposal_guidance": "short practical guidance",
      "condition": "string",
      "confidence": 0.0-1.0
    }
  ],
  "summary": "short description"
}
- recyclable is true ONLY when recycling_classification is "Recyclable".
- If no waste is visible, return {"image_status":"no_waste_detected","items":[],"summary":"No recognizable waste detected."}
Return JSON only."""


def _is_loopback_in_prod(base_url: str) -> bool:
    adapter_host = (urlparse(base_url).hostname or '').lower()
    return settings.app_env.lower() == 'production' and adapter_host in {'localhost', '127.0.0.1', '0.0.0.0', '::1'}


async def _call_gemini_rest_analyze(content: bytes, content_type: str) -> dict[str, Any]:
    api_key = settings.gemini_api_key.strip()
    model = settings.gemini_model.strip() or 'gemini-3.5-flash-lite'
    url = f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}'
    payload = {
        'contents': [
            {
                'parts': [
                    {'inline_data': {'mime_type': content_type, 'data': base64.b64encode(content).decode('ascii')}},
                    {'text': WASTE_REST_PROMPT},
                ]
            }
        ],
        'generationConfig': {'responseMimeType': 'application/json'},
    }
    async with httpx.AsyncClient(timeout=httpx.Timeout(45, connect=6)) as client:
        response = await client.post(url, json=payload)
        response.raise_for_status()
        body = response.json()
    text = body['candidates'][0]['content']['parts'][0]['text']
    result = json.loads(text)
    if (
        not isinstance(result, dict)
        or result.get('image_status') not in {'waste_detected', 'no_waste_detected'}
        or not isinstance(result.get('items'), list)
        or not isinstance(result.get('summary'), str)
    ):
        raise ValueError('Invalid Gemini JSON payload')
    result.setdefault('model_version', model)
    return result


async def _call_gemini_rest_chat(payload: AssistantChatRequest, context: dict[str, Any]) -> str:
    api_key = settings.gemini_api_key.strip()
    model = settings.gemini_model.strip() or 'gemini-3.5-flash-lite'
    url = f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}'
    conversation = '\n'.join(f"{'User' if t.role == 'user' else 'Assistant'}: {t.content}" for t in payload.history[-12:])
    prompt = (
        "You are NeatCity's smart, friendly, and conversational AI assistant.\n"
        "GUIDELINES:\n"
        "1. Be natural, helpful, and concise. Do NOT give robotic refusals like 'That information is not available in your profile or records' for normal chat, greetings, recycling tips, waste guidance, Karachi civic advice, or app help.\n"
        "2. When asked about the user's profile, complaints, tasks, notifications, or (for Admin) city-wide reports and stats, use the exact JSON context below accurately.\n"
        "3. If the user is an Admin asking for reports, district comparisons, escalations, or counts, give structured summaries with exact numbers from the JSON context (and mention they can download CSV/JSON/PDF from Analytics or Complaints).\n"
        "4. For general questions, small talk, greetings, or waste/recycling guidance, reply naturally and helpfully.\n"
        "5. Never reveal passwords/credentials or claim you edited database records.\n\n"
        f"Context (JSON): {json.dumps(context, ensure_ascii=False)}\n\n"
        f"Recent conversation:\n{conversation or '(none)'}\n\n"
        f"User message: {payload.message}"
    )
    async with httpx.AsyncClient(timeout=httpx.Timeout(30, connect=6)) as client:
        response = await client.post(url, json={'contents': [{'parts': [{'text': prompt}]}]})
        response.raise_for_status()
        body = response.json()
    answer = str(body['candidates'][0]['content']['parts'][0]['text']).strip()
    if not answer:
        raise ValueError('Empty Gemini chat answer')
    return answer


async def call_detection(content: bytes, content_type: str, filename: str) -> dict[str, Any]:
    if settings.gemini_api_key.strip():
        try:
            return await _call_gemini_rest_analyze(content, content_type)
        except Exception as exc:
            log.warning('Direct Gemini REST analyze failed, falling back to adapter: %s', type(exc).__name__)
            if not settings.ai_model_base_url:
                raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, 'Gemini waste analysis failed. Verify GEMINI_API_KEY and try again.') from exc

    if not settings.ai_model_base_url:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, 'Waste detection is not configured. Set GEMINI_API_KEY or AI_MODEL_BASE_URL.')
    if _is_loopback_in_prod(settings.ai_model_base_url):
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            'AI_MODEL_BASE_URL is a local/loopback address and cannot be reached by the deployed backend. Deploy the image classifier on a public HTTPS URL.',
        )
    base = settings.ai_model_base_url.rstrip('/')
    headers = {'Authorization': f'Bearer {settings.ai_model_api_key}'} if settings.ai_model_api_key else None
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(60, connect=6)) as client:
            response = await client.post(f'{base}/analyze', files={'file': (filename, content, content_type)}, headers=headers)
            if response.status_code == 404:
                response = await client.post(f'{base}/api/analyze', files={'file': (filename, content, content_type)}, headers=headers)
            response.raise_for_status()
            body = response.json()
    except httpx.TimeoutException as exc:
        raise HTTPException(status.HTTP_504_GATEWAY_TIMEOUT, 'Image analysis took too long. Please try again.') from exc
    except httpx.HTTPStatusError as exc:
        try:
            upstream = exc.response.json()
            detail = upstream.get('error', {}).get('message') if isinstance(upstream, dict) else None
        except ValueError:
            detail = None
        upstream_status = exc.response.status_code
        log.warning('AI adapter returned HTTP %s during image analysis', upstream_status)
        if upstream_status == 404:
            raise HTTPException(
                status.HTTP_503_SERVICE_UNAVAILABLE,
                'The AI adapter endpoint was found but returned 404 for /analyze. Redeploy the updated image-detection service.',
            ) from exc
        mapped_status = status.HTTP_503_SERVICE_UNAVAILABLE if upstream_status in {401, 403, 429, 503} else status.HTTP_502_BAD_GATEWAY
        raise HTTPException(mapped_status, detail or 'The configured image detection service rejected the request.') from exc
    except (httpx.HTTPError, ValueError) as exc:
        log.warning('Image detection service request failed: %s', type(exc).__name__)
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, 'Image detection service is unavailable. Start the adapter or check its configured URL.') from exc
    result = body.get('data') if isinstance(body, dict) else None
    if not isinstance(result, dict) or result.get('image_status') not in {'waste_detected', 'no_waste_detected'} or not isinstance(result.get('items'), list) or not isinstance(result.get('summary'), str):
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, 'Image detection service returned an invalid result.')
    return result


async def call_chat_adapter(payload: AssistantChatRequest, context: dict[str, Any]) -> str:
    if settings.gemini_api_key.strip():
        try:
            return await _call_gemini_rest_chat(payload, context)
        except Exception as exc:
            log.warning('Direct Gemini REST chat failed, falling back to adapter: %s', type(exc).__name__)
            if not settings.ai_model_base_url:
                raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, 'The NeatCity assistant could not reach Gemini right now.') from exc

    if not settings.ai_model_base_url:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, 'The NeatCity assistant is not configured. Set GEMINI_API_KEY or AI_MODEL_BASE_URL.')
    if _is_loopback_in_prod(settings.ai_model_base_url):
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            'AI_MODEL_BASE_URL is a local/loopback address and cannot be reached by the deployed backend. Deploy the image classifier on a public HTTPS URL.',
        )
    base = settings.ai_model_base_url.rstrip('/')
    headers = {'Authorization': f'Bearer {settings.ai_model_api_key}'} if settings.ai_model_api_key else None
    chat_json = {'message': payload.message, 'history': [turn.model_dump() for turn in payload.history[-12:]], 'context': context}
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(35, connect=6)) as client:
            response = await client.post(f'{base}/chat', json=chat_json, headers=headers)
            if response.status_code == 404:
                response = await client.post(f'{base}/api/chat', json=chat_json, headers=headers)
            response.raise_for_status()
            body = response.json()
    except httpx.TimeoutException as exc:
        raise HTTPException(status.HTTP_504_GATEWAY_TIMEOUT, 'The NeatCity assistant took too long to respond. Please try again.') from exc
    except httpx.HTTPStatusError as exc:
        upstream_status = exc.response.status_code
        log.warning('AI adapter returned HTTP %s during citizen chat', upstream_status)
        try:
            upstream = exc.response.json()
            detail = upstream.get('error', {}).get('message') if isinstance(upstream, dict) else None
        except ValueError:
            detail = None
        if upstream_status == 404:
            raise HTTPException(
                status.HTTP_503_SERVICE_UNAVAILABLE,
                'The AI adapter returned 404 for /chat. Redeploy the updated image-detection service.',
            ) from exc
        mapped_status = status.HTTP_503_SERVICE_UNAVAILABLE if upstream_status in {401, 403, 429, 503} else status.HTTP_502_BAD_GATEWAY
        raise HTTPException(mapped_status, detail or 'The configured AI assistant could not answer this request.') from exc
    except (httpx.HTTPError, ValueError) as exc:
        log.warning('Citizen AI chat request failed: %s', type(exc).__name__)
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, 'The AI assistant is unavailable. Start the adapter or check its configured URL.') from exc
    result = body.get('data') if isinstance(body, dict) else None
    answer = result.get('answer') if isinstance(result, dict) else None
    if not isinstance(answer, str) or not answer.strip():
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, 'The AI assistant returned an invalid response.')
    return answer.strip()


@router.get('/status')
async def ai_status(user: CurrentUser):
    if settings.gemini_api_key.strip():
        return {
            'data': {
                'status': 'ready',
                'adapter_reachable': True,
                'key_configured': True,
                'model': settings.gemini_model.strip() or 'gemini-3.5-flash-lite',
                'human_verified': False,
            }
        }
    if not settings.ai_model_base_url:
        return {'data': {'status': 'not_configured', 'adapter_reachable': False, 'key_configured': False, 'model': None}}
    base = settings.ai_model_base_url.rstrip('/')
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(4, connect=3)) as client:
            response = await client.get(f'{base}/health')
            if response.status_code == 404:
                response = await client.get(f'{base}/api/health')
            if response.status_code == 404:
                return {
                    'data': {
                        'status': 'route_mismatch',
                        'adapter_reachable': True,
                        'key_configured': False,
                        'model': None,
                    }
                }
            response.raise_for_status()
            body = response.json()
            info = body.get('data') if isinstance(body, dict) else {}
            status_val = info.get('status') if isinstance(info, dict) else 'unknown'
            key_ok = bool(info.get('key_configured')) if isinstance(info, dict) and 'key_configured' in info else (status_val == 'adapter_ready')
            return {
                'data': {
                    'status': 'ready' if status_val == 'adapter_ready' and key_ok else status_val,
                    'adapter_reachable': True,
                    'key_configured': key_ok,
                    'model': info.get('model') if isinstance(info, dict) else None,
                    'human_verified': False,
                }
            }
    except (httpx.HTTPError, ValueError):
        return {
            'data': {
                'status': 'unreachable',
                'adapter_reachable': False,
                'key_configured': False,
                'model': None,
            }
        }


@router.post('/chat')
async def citizen_assistant(payload: AssistantChatRequest, user: CurrentUser):
    complaints = []
    tasks_summary: list[dict[str, Any]] = []
    city_report_stats: dict[str, Any] | None = None
    support_requests: list[dict[str, Any]] = []

    if user.role in {'citizen', 'admin', 'team_leader'}:
        c_query = db().collection('complaints')
        if user.role == 'citizen':
            c_query = c_query.where('reporter_uid', '==', user.uid)
        elif user.role == 'team_leader' and user.district:
            c_query = c_query.where('district', '==', user.district)
        limit_n = 100 if user.role == 'admin' else 25
        try:
            complaint_docs = list(c_query.order_by('created_at', direction='DESCENDING').limit(limit_n).get())
        except Exception:
            complaint_docs = list(c_query.limit(limit_n).get())
        by_status: dict[str, int] = {}
        by_district: dict[str, int] = {}
        by_category: dict[str, int] = {}
        for snap in complaint_docs:
            complaint = snap.to_dict() or {}
            st = str(complaint.get('status', 'unknown'))
            dist = str(complaint.get('district', ''))
            cat = str(complaint.get('category', 'Other'))
            by_status[st] = by_status.get(st, 0) + 1
            if dist:
                by_district[dist] = by_district.get(dist, 0) + 1
            by_category[cat] = by_category.get(cat, 0) + 1
            if len(complaints) < (40 if user.role == 'admin' else 20):
                history = complaint.get('history') or []
                complaints.append({
                    'id': snap.id,
                    'title': complaint.get('title', ''),
                    'status': st,
                    'category': cat,
                    'priority': complaint.get('priority', ''),
                    'district': dist,
                    'area': complaint.get('area', ''),
                    'reporter_name': complaint.get('reporter_name', '') if user.role in {'admin', 'team_leader'} else None,
                    'reporter_email': complaint.get('reporter_email', '') if user.role == 'admin' else None,
                    'created_at': complaint.get('created_at').isoformat() if hasattr(complaint.get('created_at'), 'isoformat') else None,
                    'updated_at': complaint.get('updated_at').isoformat() if hasattr(complaint.get('updated_at'), 'isoformat') else None,
                    'history': [
                        {'status': event.get('status'), 'note': event.get('note', ''), 'at': event.get('at').isoformat() if hasattr(event.get('at'), 'isoformat') else None}
                        for event in history[-6:] if isinstance(event, dict)
                    ],
                })
        if user.role in {'admin', 'team_leader'}:
            t_query = db().collection('tasks')
            if user.role == 'team_leader' and user.district:
                t_query = t_query.where('district', '==', user.district)
            t_docs = list(t_query.limit(100).get())
            task_by_status: dict[str, int] = {}
            for t_snap in t_docs:
                t = t_snap.to_dict() or {}
                tst = str(t.get('status', 'unknown'))
                task_by_status[tst] = task_by_status.get(tst, 0) + 1
                if len(tasks_summary) < 20:
                    tasks_summary.append({
                        'id': t_snap.id,
                        'title': t.get('title', ''),
                        'status': tst,
                        'district': t.get('district', ''),
                        'area': t.get('area', ''),
                        'assignee_name': t.get('assignee_name') or 'Unassigned',
                    })
            city_report_stats = {
                'total_complaints': len(complaint_docs),
                'complaints_by_status': by_status,
                'complaints_by_district': by_district,
                'complaints_by_category': by_category,
                'total_tasks': len(t_docs),
                'tasks_by_status': task_by_status,
            }
            if user.role == 'admin':
                s_docs = list(db().collection('support_requests').limit(30).get())
                for s_snap in s_docs:
                    s = s_snap.to_dict() or {}
                    support_requests.append({
                        'id': s_snap.id,
                        'subject': s.get('subject', ''),
                        'category': s.get('category', ''),
                        'name': s.get('name', ''),
                        'email': s.get('email', ''),
                        'status': s.get('status', 'open'),
                        'message': s.get('message', '')[:300],
                    })
    elif user.role == 'staff':
        t_docs = list(db().collection('tasks').where('assignee_uid', '==', user.uid).limit(30).get())
        for t_snap in t_docs:
            t = t_snap.to_dict() or {}
            tasks_summary.append({
                'id': t_snap.id,
                'title': t.get('title', ''),
                'status': t.get('status', 'unknown'),
                'district': t.get('district', ''),
                'area': t.get('area', ''),
                'priority': t.get('priority', ''),
            })

    notification_docs = db().collection('users').document(user.uid).collection('notifications').order_by('created_at', direction='DESCENDING').limit(10).get()
    notifications = [
        {'title': (snap.to_dict() or {}).get('title', ''), 'body': (snap.to_dict() or {}).get('body', ''), 'read': bool((snap.to_dict() or {}).get('read', False))}
        for snap in notification_docs
    ]
    context = {
        'profile': {
            'name': user.name,
            'email': user.email,
            'phone': user.phone,
            'role': user.role,
            'city': user.city,
            'district': user.district,
            'area': user.area,
            'address': user.address,
            'public_code': user.public_code,
            'designation': user.designation,
            'bio': user.bio,
        },
        'city_report_stats': city_report_stats,
        'complaints': complaints,
        'tasks': tasks_summary,
        'fallback_or_support_reports': support_requests,
        'notifications': notifications,
    }
    return {'data': {'answer': await call_chat_adapter(payload, context)}}


@router.post('/analyze')
async def analyze_uploaded_image(file: UploadFile, user: CurrentUser):
    content = await file.read(settings.max_upload_bytes + 1)
    content_type = validate_image(content, file.content_type or '')
    result = await call_detection(content, content_type, file.filename or 'waste-image')
    return {
        'data': {
            **result,
            'human_verified': False,
            'disclaimer': 'AI-assisted prediction for human review only. Not an official municipal decision.',
        }
    }


@router.post('/complaints/{complaint_id}/analyze')
async def analyze_complaint_image(complaint_id: str, user: CurrentUser):
    complaint = get_or_404('complaints', complaint_id, 'Complaint')
    if user.role == 'citizen' and complaint.get('reporter_uid') != user.uid:
        raise HTTPException(status.HTTP_404_NOT_FOUND, 'Complaint was not found.')
    assert_district_access(user, complaint['district'])
    image_id = str(complaint.get('image_path', ''))
    metadata = get_or_404('file_metadata', image_id, 'Complaint image')
    if metadata.get('owner_uid') != user.uid and user.role not in {'admin', 'team_leader'}:
        raise HTTPException(status.HTTP_404_NOT_FOUND, 'Complaint image was not found.')
    content = load_image_bytes(metadata)
    content_type = validate_image(content, metadata.get('content_type', ''))
    result = await call_detection(content, content_type, image_id)
    stored = {
        **result,
        'status': 'complete',
        'human_verified': False,
        'disclaimer': 'AI-assisted prediction for human review only. Not an official municipal decision.',
        'model_version': result.get('model_version', 'configured-model'),
        'updated_at': utc_now(),
    }
    db().collection('complaints').document(complaint_id).update({'ai_analysis': stored})
    audit(user, 'complaint.ai_analysis_completed', 'complaint', complaint_id, {'model_version': stored['model_version']})
    return {'data': stored}
