export type StoryTheme =
  | "leadership"
  | "teamwork"
  | "conflict"
  | "failure"
  | "problem-solving"
  | "initiative"
  | "ambiguity"
  | "deadline"
  | "communication"
  | "growth";

export interface Story {
  id: string;
  title: string;
  situation: string;
  task: string;
  actions: string[];
  result: string;
  impact: string;
  skills: string[];
  themes: StoryTheme[];
}

export interface Question {
  id: string;
  category: string;
  prompt: string;
  tags: StoryTheme[];
}

export interface AnswerVariant {
  id: string;
  tone: "confident" | "conversational" | "concise";
  summary: string;
  star: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
  whyItWorks: string;
  mistakesToAvoid: string[];
  audioScript: string;
}

export interface AudioTrack {
  id: string;
  title: string;
  durationLabel: string;
  script: string;
}

export interface ResumeProfile {
  id: string;
  userId: string | null;
  fullName: string;
  headline: string;
  rawText: string;
  stories: Story[];
  createdAt: string;
}

export interface PrepSession {
  id: string;
  profileId: string;
  userId: string | null;
  selectedQuestionId: string;
  answers: AnswerVariant[];
  audioQueue: AudioTrack[];
  createdAt: string;
}

export interface AppSettings {
  aiProvider: "mock" | "gemini";
  ttsProvider: "mock" | "browser";
  enableAudioCaching: boolean;
}

export interface AuthSummary {
  userId: string | null;
  email: string | null;
  isAuthenticated: boolean;
}

export interface PrepResponse {
  profile: ResumeProfile;
  stories: Story[];
  questions: Question[];
  selectedQuestion: Question;
  answers: AnswerVariant[];
  audioQueue: AudioTrack[];
  session: PrepSession;
  settings: AppSettings;
}
