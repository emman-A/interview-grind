import { GoogleGenAI } from "@google/genai";

let cachedClient: GoogleGenAI | null = null;

export function getGeminiClient() {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }

  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  return cachedClient;
}

export function getGeminiModels() {
  return {
    text: process.env.GEMINI_TEXT_MODEL || "gemini-2.5-flash",
    parser: process.env.GEMINI_PARSER_MODEL || "gemini-2.5-flash"
  };
}
