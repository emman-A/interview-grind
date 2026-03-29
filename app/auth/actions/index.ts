"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function signInWithOtp(
  _previousState: { error: string; success: string },
  formData: FormData
) {
  const email = String(formData.get("email") || "").trim();
  const supabase = await createSupabaseServerClient();

  if (!email) {
    return { error: "Email is required.", success: "" };
  }

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/callback`
    }
  });

  if (error) {
    return { error: error.message, success: "" };
  }

  return { error: "", success: "Check your email for a magic link." };
}
