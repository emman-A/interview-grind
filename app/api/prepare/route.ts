import { NextRequest, NextResponse } from "next/server";
import { buildPrepResponse } from "@/lib/answer-generator";
import { buildResumeProfile } from "@/lib/profiles";
import { persistPrepResponse } from "@/lib/store";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    resumeText?: string;
    questionId?: string;
  };

  const supabase = await createSupabaseServerClient().catch(() => null);
  const {
    data: { user }
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };

  const profile = await buildResumeProfile(body.resumeText ?? "", user?.id ?? null);
  const response = await persistPrepResponse(await buildPrepResponse(profile, body.questionId), supabase);

  return NextResponse.json(response);
}
