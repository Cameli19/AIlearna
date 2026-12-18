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
// Use gemini-3.5-flash-lite for ultra-fast conversational latency (< 3 seconds)
export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
