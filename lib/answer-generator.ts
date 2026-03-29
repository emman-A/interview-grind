import { generateAnswersWithAI } from "@/lib/ai";
import { QUESTION_BANK } from "@/lib/question-bank";
import { AnswerVariant, AudioTrack, PrepResponse, Question, ResumeProfile, Story } from "@/lib/types";

const fallbackStory: Story = {
  id: "story-fallback",
  title: "A representative project from my background",
  situation: "I was working on a project that needed clearer ownership and stronger execution.",
  task: "My goal was to break the work into manageable parts, align with others, and deliver something useful.",
  actions: [
    "gathered context from stakeholders",
    "prioritized the highest-impact work",
    "iterated quickly based on feedback"
  ],
  result: "The project shipped successfully and taught me how to connect process, collaboration, and measurable impact.",
  impact: "The project shipped successfully and taught me how to connect process, collaboration, and measurable impact.",
  skills: [],
  themes: ["problem-solving", "communication", "growth"]
};

function scoreStory(question: Question, story: Story): number {
  const tagMatches = question.tags.filter((tag) => story.themes.includes(tag)).length;
  const skillWeight = Math.min(story.skills.length, 3) * 0.15;
  return tagMatches + skillWeight;
}

function pickStories(question: Question, stories: Story[]): Story[] {
  const ranked = [...stories]
    .sort((a, b) => scoreStory(question, b) - scoreStory(question, a))
    .slice(0, 3);

  return ranked.length ? ranked : [fallbackStory];
}

function buildVariant(question: Question, story: Story, tone: AnswerVariant["tone"], index: number): AnswerVariant {
  const toneIntro: Record<AnswerVariant["tone"], string> = {
    confident: "One example that stands out is",
    conversational: "A good example for me was",
    concise: "The clearest example is"
  };

  const actionText = story.actions.join(", then ");
  const summary = `${toneIntro[tone]} ${story.title}, where I turned ${story.situation.toLowerCase()} into a measurable result.`;

  return {
    id: `${question.id}-${tone}-${index}`,
    tone,
    summary,
    star: {
      situation: story.situation,
      task: story.task,
      action: `I focused on ${actionText}. I kept stakeholders aligned and adjusted quickly as the work evolved.`,
      result: `${story.result} That experience made me more intentional about tying execution back to impact.`
    },
    whyItWorks: "It is specific, tied to a real experience, and finishes with measurable impact plus reflection.",
    mistakesToAvoid: [
      "Do not spend too long on background before getting to your action.",
      "Avoid saying 'we' for every step; make your contribution clear.",
      "End with a result, not just the process."
    ],
    audioScript: `${question.prompt} ${summary} Situation: ${story.situation}. Task: ${story.task}. Action: ${actionText}. Result: ${story.result}.`
  };
}

function buildFallbackAnswers(question: Question, stories: Story[]) {
  const tones: AnswerVariant["tone"][] = ["confident", "conversational", "concise"];
  return tones.map((tone, index) => buildVariant(question, stories[index] ?? stories[0], tone, index));
}

function buildAudioQueue(question: Question, answers: AnswerVariant[]): AudioTrack[] {
  return answers.map((answer, index) => ({
    id: `audio-${index}`,
    title: `${question.category} practice ${index + 1}`,
    durationLabel: `${75 + index * 15}s`,
    script: answer.audioScript
  }));
}

export async function buildPrepResponse(profile: ResumeProfile, selectedQuestionId?: string): Promise<PrepResponse> {
  const selectedQuestion = QUESTION_BANK.find((question) => question.id === selectedQuestionId) ?? QUESTION_BANK[0];
  const chosenStories = pickStories(selectedQuestion, profile.stories);
  const aiAnswers = await generateAnswersWithAI(selectedQuestion.prompt, chosenStories).catch(() => null);
  const answers = aiAnswers ?? buildFallbackAnswers(selectedQuestion, chosenStories);
  const audioQueue = buildAudioQueue(selectedQuestion, answers);

  return {
    profile,
    stories: profile.stories,
    questions: QUESTION_BANK,
    selectedQuestion,
    answers,
    audioQueue,
    session: {
      id: `session-${Date.now()}`,
      profileId: profile.id,
      userId: profile.userId,
      selectedQuestionId: selectedQuestion.id,
      answers,
      audioQueue,
      createdAt: new Date().toISOString()
    },
    settings: {
      aiProvider: process.env.GEMINI_API_KEY ? "gemini" : "mock",
      ttsProvider: "mock",
      enableAudioCaching: true
    }
  };
}
