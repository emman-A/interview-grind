import { NextRequest, NextResponse } from "next/server";
import { getProviderStatus } from "@/lib/providers";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { script?: string };
  const provider = getProviderStatus();
  const script = body.script?.trim() ?? "";

  if (!script) {
    return NextResponse.json({ ok: false, message: "A script is required." }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    provider: provider.settings.ttsProvider,
    cached: provider.settings.enableAudioCaching,
    message: "Audio is currently using a mock or browser-based playback path. Gemini text generation is active when configured.",
    preview: script.slice(0, 140)
  });
}
