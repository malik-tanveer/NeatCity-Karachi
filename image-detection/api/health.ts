import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getGeminiConfig } from '../src/analyze.js';

export default function handler(_request: VercelRequest, response: VercelResponse) {
  const { model, keyConfigured } = getGeminiConfig();
  response.setHeader('Cache-Control', 'no-store');
  response.status(200).json({
    data: {
      status: keyConfigured ? 'adapter_ready' : 'key_missing',
      model,
      key_configured: keyConfigured,
    },
  });
}
