import { AppSettings } from "@/lib/types";
import { getGeminiModels } from "@/lib/gemini";
import { isSupabaseConfigured } from "@/lib/supabase";

export function getAppSettings(): AppSettings {
  return {
    aiProvider: process.env.GEMINI_API_KEY ? "gemini" : "mock",
    ttsProvider: "mock",
    enableAudioCaching: true
  };
}

export function getProviderStatus() {
  const settings = getAppSettings();
  const models = getGeminiModels();

  return {
    settings,
    models: {
      ...models,
      tts: "browser-or-mock"
    },
    storage: isSupabaseConfigured() ? "supabase" : "memory",
    aiReady: settings.aiProvider === "gemini",
    ttsReady: false,
    supabaseReady: isSupabaseConfigured()
  };
}
