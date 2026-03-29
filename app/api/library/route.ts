import { NextResponse } from "next/server";
import { listProfiles, listSessions } from "@/lib/store";
import { getProviderStatus } from "@/lib/providers";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createSupabaseServerClient().catch(() => null);
  const {
    data: { user }
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };

  const [profiles, sessions] = await Promise.all([
    listProfiles(supabase, user?.id ?? null),
    listSessions(supabase, user?.id ?? null)
  ]);

  return NextResponse.json({
    profiles,
    sessions,
    auth: {
      userId: user?.id ?? null,
      email: user?.email ?? null,
      isAuthenticated: Boolean(user)
    },
    providers: getProviderStatus()
  });
}
