"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { sampleResume } from "@/lib/mock-data";
import { getAudioPlaylistSummary } from "@/lib/audio";
import { PRACTICE_STEPS } from "@/lib/practice";
import { AuthSummary, PrepResponse, PrepSession, ResumeProfile } from "@/lib/types";
import { AuthCard } from "@/components/auth-card";

interface LibraryResponse {
  profiles: ResumeProfile[];
  sessions: PrepSession[];
  auth: AuthSummary;
  providers: {
    settings: {
      aiProvider: "mock" | "gemini";
      ttsProvider: "mock" | "browser";
      enableAudioCaching: boolean;
    };
    models: {
      text: string;
      parser: string;
      tts: string;
    };
    storage: "memory" | "supabase";
    aiReady: boolean;
    ttsReady: boolean;
    supabaseReady: boolean;
  };
}

const defaultData: PrepResponse = {
  profile: {
    id: "",
    userId: null,
    fullName: "",
    headline: "",
    rawText: "",
    stories: [],
    createdAt: ""
  },
  stories: [],
  questions: [],
  selectedQuestion: {
    id: "",
    category: "",
    prompt: "",
    tags: []
  },
  answers: [],
  audioQueue: [],
  session: {
    id: "",
    profileId: "",
    userId: null,
    selectedQuestionId: "",
    answers: [],
    audioQueue: [],
    createdAt: ""
  },
  settings: {
    aiProvider: "mock",
    ttsProvider: "mock",
    enableAudioCaching: true
  }
};

const emptyLibrary: LibraryResponse = {
  profiles: [],
  sessions: [],
  auth: {
    userId: null,
    email: null,
    isAuthenticated: false
  },
  providers: {
    settings: {
      aiProvider: "mock",
      ttsProvider: "mock",
      enableAudioCaching: true
    },
    models: {
      text: "gemini-2.5-flash",
      parser: "gemini-2.5-flash",
      tts: "browser-or-mock"
    },
    storage: "memory",
    aiReady: false,
    ttsReady: false,
    supabaseReady: false
  }
};

async function fetchPrep(resumeText: string, questionId?: string) {
  const response = await fetch("/api/prepare", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resumeText, questionId })
  });

  return (await response.json()) as PrepResponse;
}

async function fetchLibrary() {
  const response = await fetch("/api/library");
  return (await response.json()) as LibraryResponse;
}

export function Dashboard() {
  const [resumeText, setResumeText] = useState(sampleResume);
  const [data, setData] = useState<PrepResponse>(defaultData);
  const [library, setLibrary] = useState<LibraryResponse>(emptyLibrary);
  const [activeQuestionId, setActiveQuestionId] = useState<string>();
  const [practiceStarted, setPracticeStarted] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    void Promise.all([fetchPrep(sampleResume), fetchLibrary()]).then(([nextData, nextLibrary]) => {
      startTransition(() => {
        setData(nextData);
        setLibrary(nextLibrary);
        setActiveQuestionId(nextData.selectedQuestion.id);
      });
    });
  }, []);

  const playlist = useMemo(() => getAudioPlaylistSummary(data.audioQueue), [data.audioQueue]);

  const refreshLibrary = async () => {
    const nextLibrary = await fetchLibrary();
    startTransition(() => setLibrary(nextLibrary));
  };

  const generate = (questionId?: string) => {
    void fetchPrep(resumeText, questionId).then((nextData) => {
      startTransition(() => {
        setData(nextData);
        setActiveQuestionId(nextData.selectedQuestion.id);
      });
      void refreshLibrary();
    });
  };

  return (
    <div className="shell">
      <section className="hero">
        <div className="eyebrow">Personalized Behavioral Prep</div>
        <h1>Interview stories that sound like you.</h1>
        <p>
          Upload or paste a resume, map it into reusable STAR stories, generate three answer styles for each question,
          and practice with an audio-first workflow built for commute sessions and repetition.
        </p>

        <div className="hero-grid">
          <div className="stat-card">
            <span>Question bank</span>
            <strong>{data.questions.length || 12}</strong>
          </div>
          <div className="stat-card">
            <span>Extracted stories</span>
            <strong>{data.stories.length || 0}</strong>
          </div>
          <div className="stat-card">
            <span>Audio playlist</span>
            <strong>{playlist.durationMinutes || 0} min</strong>
          </div>
          <div className="stat-card">
            <span>Saved sessions</span>
            <strong>{library.sessions.length}</strong>
          </div>
        </div>
      </section>

      <section className="workspace">
        <aside className="panel stack">
          <div>
            <h2>Resume Workspace</h2>
            <p className="helper">
              Start by pasting a resume. Gemini turns experience bullets into reusable STAR-ready story blocks, with a local fallback when no API key is set.
            </p>
          </div>

          {!library.auth.isAuthenticated && library.providers.supabaseReady ? <AuthCard /> : null}

          <textarea
            className="textarea"
            value={resumeText}
            onChange={(event) => setResumeText(event.target.value)}
            placeholder="Paste resume text here..."
          />

          <div className="row">
            <button className="button" onClick={() => generate(activeQuestionId)} disabled={isPending}>
              {isPending ? "Refreshing..." : "Generate Prep Pack"}
            </button>
            {library.auth.isAuthenticated ? (
              <form action="/auth/signout" method="post">
                <button className="button-secondary" type="submit">
                  Sign out
                </button>
              </form>
            ) : null}
          </div>

          <div className="story-card">
            <h4>{data.profile.fullName || "Candidate profile"}</h4>
            <p>{data.profile.headline || "Paste a resume to build a reusable story bank."}</p>
          </div>

          <div className="story-card">
            <h4>Workspace status</h4>
            <p>{library.auth.isAuthenticated ? `Signed in as ${library.auth.email}` : "Not signed in yet"}</p>
            <p>Storage: {library.providers.storage}</p>
            <p>AI: {library.providers.settings.aiProvider}</p>
            <p>TTS: {library.providers.settings.ttsProvider}</p>
          </div>

          <div className="stories-grid">
            {data.stories.map((story) => (
              <article key={story.id} className="story-card">
                <h4>{story.title}</h4>
                <p>{story.impact}</p>
                <div className="tag-row">
                  {story.themes.map((theme) => (
                    <span className="pill" key={theme}>
                      {theme}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </aside>

        <div className="stack">
          <section className="panel">
            <div className="section-head">
              <div>
                <h2>Behavioral Question Bank</h2>
                <p className="helper">Choose a prompt and the app will tailor three answer variants from your story bank.</p>
              </div>
            </div>

            <div className="questions-grid">
              {data.questions.map((question) => (
                <button
                  key={question.id}
                  className={`question-card ${activeQuestionId === question.id ? "active" : ""}`}
                  onClick={() => generate(question.id)}
                >
                  <h4>{question.prompt}</h4>
                  <p>{question.category}</p>
                  <div className="tag-row">
                    {question.tags.map((tag) => (
                      <span className="pill" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="panel stack">
            <div className="section-head">
              <div>
                <h2>Suggested Answers</h2>
                <p className="helper">{data.selectedQuestion.prompt}</p>
              </div>
            </div>

            <div className="answers-grid">
              {data.answers.map((answer) => (
                <article className="answer-card" key={answer.id}>
                  <h4>{answer.tone} answer</h4>
                  <p>{answer.summary}</p>

                  <div className="answer-structure">
                    <div>
                      <strong>Situation</strong>
                      <span>{answer.star.situation}</span>
                    </div>
                    <div>
                      <strong>Task</strong>
                      <span>{answer.star.task}</span>
                    </div>
                    <div>
                      <strong>Action</strong>
                      <span>{answer.star.action}</span>
                    </div>
                    <div>
                      <strong>Result</strong>
                      <span>{answer.star.result}</span>
                    </div>
                  </div>

                  <div className="footer-note">Why it works: {answer.whyItWorks}</div>
                </article>
              ))}
            </div>
          </section>

          <section className="panel stack">
            <div className="section-head">
              <div>
                <h2>Audio and Practice Mode</h2>
                <p className="helper">Gemini now powers the text side of the app. Audio is currently mock or browser-based so you can stay on a free stack.</p>
              </div>
            </div>

            <div className="metrics">
              <div className="metric">
                <span>Tracks</span>
                <strong>{playlist.tracks}</strong>
              </div>
              <div className="metric">
                <span>Total time</span>
                <strong>{playlist.durationMinutes}m</strong>
              </div>
              <div className="metric">
                <span>Answer styles</span>
                <strong>{data.answers.length}</strong>
              </div>
            </div>

            <div className="answers-grid">
              {data.audioQueue.map((track) => (
                <article className="audio-card" key={track.id}>
                  <h4>{track.title}</h4>
                  <p>{track.script}</p>
                  <div className="tag-row">
                    <span className="pill">{track.durationLabel}</span>
                    <span className="pill">{data.settings.ttsProvider}</span>
                  </div>
                </article>
              ))}
            </div>

            <div className="practice-shell">
              <div className="row">
                <button className="button" onClick={() => setPracticeStarted((value) => !value)}>
                  {practiceStarted ? "Reset practice" : "Start practice mode"}
                </button>
              </div>

              {practiceStarted ? (
                <>
                  <div className="practice-timer">Practice window: 90 seconds</div>
                  {PRACTICE_STEPS.map((step) => (
                    <article key={step.title} className="mode-card">
                      <h4>{step.title}</h4>
                      <p>{step.description}</p>
                    </article>
                  ))}
                </>
              ) : (
                <article className="mode-card">
                  <h4>Practice flow</h4>
                  <p>
                    Press start to simulate the listen, pause, compare, and refine loop. Once signed in, your prep history and story banks become account-specific.
                  </p>
                </article>
              )}
            </div>
          </section>

          <section className="panel stack">
            <div className="section-head">
              <div>
                <h2>Prep Library</h2>
                <p className="helper">Recent profiles and sessions are fetched for the signed-in user when auth is enabled.</p>
              </div>
              <button className="button-secondary" onClick={() => void refreshLibrary()}>
                Refresh library
              </button>
            </div>

            <div className="answers-grid">
              {library.profiles.slice(0, 3).map((profile) => (
                <article className="story-card" key={profile.id}>
                  <h4>{profile.fullName}</h4>
                  <p>{profile.headline}</p>
                  <div className="tag-row">
                    <span className="pill">{profile.stories.length} stories</span>
                  </div>
                </article>
              ))}
            </div>

            <div className="answers-grid">
              {library.sessions.slice(0, 4).map((session) => (
                <article className="audio-card" key={session.id}>
                  <h4>{session.selectedQuestionId}</h4>
                  <p>{new Date(session.createdAt).toLocaleString()}</p>
                  <div className="tag-row">
                    <span className="pill">{session.answers.length} answers</span>
                    <span className="pill">{session.audioQueue.length} tracks</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}
