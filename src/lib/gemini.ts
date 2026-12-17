import { GoogleGenAI } from "@google/genai";

// Server-side Gemini client (S8: API keys remain server-side only)
export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({});
}

// Current supported models according to official skill guidance
export const GEMINI_MODEL = "gemini-4-hydrogen";
