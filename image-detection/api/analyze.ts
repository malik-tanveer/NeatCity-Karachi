import type { VercelRequest, VercelResponse } from '@vercel/node';
import { analyzeWasteImage, getGeminiConfig } from '../src/analyze.js';

const maxBytes = 4 * 1024 * 1024;
const acceptedMime = new Set(['image/jpeg', 'image/png', 'image/webp']);
const adapterApiKey = process.env.AI_ADAPTER_API_KEY?.trim() || '';

async function readBody(request: VercelRequest) {
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of request) {
    const data = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += data.length;
    if (size > maxBytes + 64 * 1024) throw new Error('IMAGE_TOO_LARGE');
    chunks.push(data);
  }
  return Buffer.concat(chunks);
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    response.status(405).json({ error: { message: 'Method not allowed.' } });
    return;
  }
  if (adapterApiKey && request.headers.authorization !== `Bearer ${adapterApiKey}`) {
    response.status(401).json({ error: { message: 'Unauthorized adapter request.' } });
    return;
  }

  const { model, keyConfigured } = getGeminiConfig();
  if (!keyConfigured) {
    response.status(503).json({ error: { message: 'GEMINI_API_KEY is not configured on the AI adapter service.' } });
    return;
  }

  try {
    const body = await readBody(request);
    const webRequest = new Request('http://image-detection.local/analyze', {
      method: 'POST',
      headers: { 'content-type': String(request.headers['content-type'] || '') },
      body: new Uint8Array(body),
    });
    const form = await webRequest.formData();
    const upload = form.get('file');
    if (!(upload instanceof File)) {
      response.status(400).json({ error: { message: 'Upload an image in the file field.' } });
      return;
    }
    if (!acceptedMime.has(upload.type)) {
      response.status(415).json({ error: { message: 'Use a JPEG, PNG, or WebP image.' } });
      return;
    }
    if (upload.size === 0 || upload.size > maxBytes) {
      response.status(413).json({ error: { message: 'Image must be between 1 byte and 4 MB.' } });
      return;
    }
    const result = await analyzeWasteImage(Buffer.from(await upload.arrayBuffer()), upload.type);
    response.status(200).json({
      data: {
        ...result,
        model_version: model,
        human_verified: false,
        disclaimer: 'AI-assisted prediction for human review only. Not an official municipal decision.',
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'IMAGE_TOO_LARGE') {
      response.status(413).json({ error: { message: 'Image must be smaller than 4 MB.' } });
      return;
    }
    const status = (error as { status?: number })?.status;
    response.status(status === 401 || status === 403 || status === 429 ? 503 : status ? 502 : 500).json({
      error: { message: status ? 'The Gemini provider rejected the analysis request.' : 'The model returned an invalid result.' },
    });
  }
}
