import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";
import { WASTE_ANALYSIS_PROMPT } from "./prompt.js";
import { WasteAnalysisSchema, type WasteAnalysis } from "./schema.js";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(currentDir, "../.env") });

export function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const keyConfigured =
    Boolean(apiKey) && apiKey !== "your_gemini_api_key_here";
  return { apiKey, model, keyConfigured };
}

export async function analyzeWasteImage(
  imageBuffer: Buffer,
  mimeType: string
): Promise<WasteAnalysis> {
  const { apiKey, model, keyConfigured } = getGeminiConfig();

  if (!keyConfigured) {
    const err = new Error(
      "GEMINI_API_KEY is missing or still set to a placeholder. Configure a valid key in image-detection/.env."
    );
    err.name = "MissingApiKeyError";
    throw err;
  }

  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        inlineData: {
          mimeType,
          data: imageBuffer.toString("base64")
        }
      },
      {
        text: WASTE_ANALYSIS_PROMPT
      }
    ],
    config: {
      responseMimeType: "application/json"
    }
  });

  const responseText = response.text;

  if (!responseText) {
    throw new Error("Gemini returned an empty response.");
  }
  const parsedResponse: unknown = JSON.parse(responseText);

  return WasteAnalysisSchema.parse(parsedResponse);
}

export type ChatTurn = { role: 'user' | 'assistant'; content: string };

export async function answerCitizenQuestion(
  message: string,
  history: ChatTurn[],
  context: Record<string, unknown>,
): Promise<string> {
  const { apiKey, model, keyConfigured } = getGeminiConfig();
  if (!keyConfigured) {
    const err = new Error('GEMINI_API_KEY is missing or still set to a placeholder. Configure a valid key in image-detection/.env.');
    err.name = 'MissingApiKeyError';
    throw err;
  }

  const conversation = history.slice(-12).map((turn) => `${turn.role === 'user' ? 'User' : 'Assistant'}: ${turn.content}`).join('\n');
  const prompt = [
    'You are NeatCity’s smart, friendly, and conversational AI assistant.',
    'GUIDELINES:',
    '1. Be natural, helpful, and concise — talk like a real smart assistant. Never give robotic refusals like "That information is not available in your profile or records" for general chat, greetings, recycling advice, environmental tips, Karachi cleanliness guidance, or NeatCity questions.',
    '2. When the user asks about their own profile, complaints, tasks, notifications, or (if admin) city-wide reports and analytics, use the exact JSON context below accurately.',
    '3. If the user is an Admin and asks for reports, counts, district summaries, escalations, or trends, provide clean, structured summaries with exact numbers from the JSON context (and remind them they can export CSV/JSON/PDF from Analytics or Complaints).',
    '4. Answer general questions (waste sorting, recycling, health/safety around garbage, app usage, greetings, follow-ups, small talk) naturally and helpfully.',
    '5. Only say a specific record is missing if the user asked for a private record/ID that truly is not in the JSON — and always stay friendly with a helpful next step.',
    '6. Never leak another user’s private password/credentials, and do not claim you changed database records.',
    '7. Keep answers clear, well-structured, and easy to scan (use short bullets or mini tables when summarizing reports).',
    `Authenticated user & system context (JSON): ${JSON.stringify(context)}`,
    `Recent conversation:\n${conversation || '(none)'}`,
    `User message: ${message}`,
  ].join('\n\n');
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({ model, contents: prompt });
  const answer = response.text?.trim();
  if (!answer) throw new Error('Gemini returned an empty chat response.');
  return answer;
}

