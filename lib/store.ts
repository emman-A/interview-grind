import { SupabaseClient } from "@supabase/supabase-js";
import { PrepResponse, PrepSession, ResumeProfile, Story } from "@/lib/types";

const profileStore = new Map<string, ResumeProfile>();
const sessionStore = new Map<string, PrepSession>();

function mapProfileRow(profile: ResumeProfile) {
  return {
    id: profile.id,
    user_id: profile.userId,
    full_name: profile.fullName,
    headline: profile.headline,
    raw_text: profile.rawText,
    created_at: profile.createdAt
  };
}

function mapStoryRows(profileId: string, stories: Story[]) {
  return stories.map((story) => ({
    id: story.id,
    profile_id: profileId,
    title: story.title,
    situation: story.situation,
    task: story.task,
    actions: story.actions,
    result: story.result,
    impact: story.impact,
    skills: story.skills,
    themes: story.themes
  }));
}

function mapSessionRow(session: PrepSession) {
  return {
    id: session.id,
    profile_id: session.profileId,
    user_id: session.userId,
    selected_question_id: session.selectedQuestionId,
    answers: session.answers,
    audio_queue: session.audioQueue,
    created_at: session.createdAt
  };
}

function hydrateProfiles(profileRows: Array<any>, storyRows: Array<any>): ResumeProfile[] {
  return profileRows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    fullName: row.full_name,
    headline: row.headline,
    rawText: row.raw_text,
    createdAt: row.created_at,
    stories: storyRows
      .filter((story) => story.profile_id === row.id)
      .map((story) => ({
        id: story.id,
        title: story.title,
        situation: story.situation,
        task: story.task,
        actions: story.actions,
        result: story.result,
        impact: story.impact,
        skills: story.skills,
        themes: story.themes
      }))
  }));
}

function hydrateSessions(rows: Array<any>): PrepSession[] {
  return rows.map((row) => ({
    id: row.id,
    profileId: row.profile_id,
    userId: row.user_id,
    selectedQuestionId: row.selected_question_id,
    answers: row.answers,
    audioQueue: row.audio_queue,
    createdAt: row.created_at
  }));
}

export async function saveProfile(profile: ResumeProfile, supabase: SupabaseClient | null) {
  if (supabase && profile.userId) {
    await supabase.from("profiles").upsert(mapProfileRow(profile));
    await supabase.from("stories").delete().eq("profile_id", profile.id);
    if (profile.stories.length) {
      await supabase.from("stories").upsert(mapStoryRows(profile.id, profile.stories));
    }
    return profile;
  }

  profileStore.set(profile.id, profile);
  return profile;
}

export async function listProfiles(supabase: SupabaseClient | null, userId: string | null) {
  if (supabase && userId) {
    const [{ data: profiles }, { data: stories }] = await Promise.all([
      supabase.from("profiles").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
      supabase.from("stories").select("*, profiles!inner(user_id)").eq("profiles.user_id", userId)
    ]);

    return hydrateProfiles(profiles ?? [], stories ?? []);
  }

  return [...profileStore.values()]
    .filter((profile) => profile.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function saveSession(session: PrepSession, supabase: SupabaseClient | null) {
  if (supabase && session.userId) {
    await supabase.from("prep_sessions").upsert(mapSessionRow(session));
    return session;
  }

  sessionStore.set(session.id, session);
  return session;
}

export async function listSessions(supabase: SupabaseClient | null, userId: string | null) {
  if (supabase && userId) {
    const { data } = await supabase
      .from("prep_sessions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    return hydrateSessions(data ?? []);
  }

  return [...sessionStore.values()]
    .filter((session) => session.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function persistPrepResponse(response: PrepResponse, supabase: SupabaseClient | null) {
  await saveProfile(response.profile, supabase);
  await saveSession(response.session, supabase);
  return response;
}
