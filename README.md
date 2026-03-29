# Interview Grind

Behavioral interview prep app prototype built with Next.js.

## What it includes

- Resume text workspace
- Resume-to-story parsing
- Behavioral question bank
- Three STAR answer variants per question
- Audio playlist abstraction for text-to-speech
- Practice mode UI
- API routes for prep generation, audio previews, and saved library state
- Gemini-backed story extraction and answer generation with graceful fallbacks
- Supabase-backed persistence with auth-aware row ownership
- Magic-link authentication for saved prep history

## Current architecture

- `app/api/prepare`: builds a resume profile, story bank, prep session, and answer pack
- `app/api/library`: returns saved profiles, sessions, auth state, and provider readiness
- `app/api/audio`: returns a mock audio preview for now
- `app/auth/actions`: magic-link sign-in action
- `app/auth/callback`: exchanges auth codes for sessions
- `middleware.ts`: refreshes Supabase auth sessions
- `lib/ai.ts`: Gemini structured extraction and answer generation
- `lib/gemini.ts`: Gemini client and model configuration
- `lib/supabase/browser.ts`: browser auth client
- `lib/supabase/server.ts`: server auth client
- `lib/store.ts`: persistence layer using user-scoped Supabase access
- `db/schema.sql`: SQL schema and RLS policies

## Environment setup

Copy `.env.example` to `.env.local` and set:

- `GEMINI_API_KEY`
- `GEMINI_TEXT_MODEL` optional, defaults to `gemini-2.5-flash`
- `GEMINI_PARSER_MODEL` optional, defaults to `gemini-2.5-flash`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL` for magic-link redirects, for example `http://localhost:3000`

## Supabase setup

1. Create a Supabase project.
2. Enable Email auth in the Supabase Auth settings.
3. Add your local site URL and callback URL to the auth redirect allow list.
4. Run `db/schema.sql` in the Supabase SQL editor.

## Run locally

1. Install dependencies with `npm install`
2. Copy `.env.example` to `.env.local`
3. Add your Gemini and Supabase keys
4. Set `NEXT_PUBLIC_SITE_URL`
5. Apply `db/schema.sql` in Supabase
6. Start the app with `npm run dev`

## Notes

- The app uses `@google/genai` for Gemini text generation.
- The app uses `@supabase/supabase-js` v2 with `@supabase/ssr` for Next.js auth.
- Persistence is user-scoped through Row Level Security policies.
- Audio is currently mock or browser-based so the stack can stay free.
- If Gemini or Supabase is not configured, the app falls back to local heuristics and in-memory storage.

## Next upgrades

- Add browser speech synthesis playback controls
- Persist generated audio files in Supabase Storage
- Add voice recording and transcription-based answer scoring
- Add bookmarks, favorites, and progress tracking
