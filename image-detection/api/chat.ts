import type { VercelRequest, VercelResponse } from '@vercel/node';
import { answerCitizenQuestion, getGeminiConfig, type ChatTurn } from '../src/analyze.js';

const adapterApiKey = process.env.AI_ADAPTER_API_KEY?.trim() || '';

function authorized(request: VercelRequest) {
  if (!adapterApiKey) return true;
  return request.headers.authorization === `Bearer ${adapterApiKey}`;
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    response.status(405).json({ error: { message: 'Method not allowed.' } });
    return;
  }
  if (!authorized(request)) {
    response.status(401).json({ error: { message: 'Unauthorized adapter request.' } });
    return;
  }

  const { model, keyConfigured } = getGeminiConfig();
  if (!keyConfigured) {
    response.status(503).json({ error: { message: 'GEMINI_API_KEY is not configured on the AI adapter service.' } });
    return;
  }

  const chat = request.body as {
    message?: unknown;
    history?: unknown;
    context?: unknown;
  };
  if (
    typeof chat?.message !== 'string' ||
    !chat.message.trim() ||
    chat.message.length > 2000 ||
    !Array.isArray(chat.history) ||
    chat.history.length > 12 ||
    !chat.context ||
    typeof chat.context !== 'object'
  ) {
    response.status(422).json({ error: { message: 'Chat message or private account context is invalid.' } });
    return;
  }
  const history = chat.history as ChatTurn[];
  if (
    history.some(
      (turn) =>
        !turn ||
        !['user', 'assistant'].includes(turn.role) ||
        typeof turn.content !== 'string' ||
        turn.content.length > 2000,
    )
  ) {
    response.status(422).json({ error: { message: 'Chat history is invalid.' } });
    return;
  }

  try {
    const answer = await answerCitizenQuestion(chat.message, history, chat.context as Record<string, unknown>);
    response.status(200).json({ data: { answer, model_version: model } });
  } catch (error) {
    const status = (error as { status?: number })?.status;
    response.status(status === 401 || status === 403 ? 503 : status === 429 ? 503 : 502).json({
      error: { message: 'The configured Gemini service could not answer this request.' },
    });
  }
}
