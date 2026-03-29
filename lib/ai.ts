import { buildAnswerGenerationPrompt, buildStoryExtractionPrompt } from "@/lib/prompts";
import { getGeminiClient, getGeminiModels } from "@/lib/gemini";
import {
  answerSetJsonSchema,
  answerSetSchema,
  profileExtractionJsonSchema,
  profileExtractionSchema
} from "@/lib/schemas";
import { AnswerVariant, ResumeProfile, Story } from "@/lib/types";

function buildProfileId() {
  return `profile-${Date.now()}`;
}

function normalizeStories(stories: Story[]) {
  return stories.slice(0, 8).map((story, index) => ({
    ...story,
    id: story.id || `story-${index + 1}`
  }));
}

function parseJsonText(text: string) {
  return JSON.parse(text.trim());
}

export async function extractProfileWithAI(resumeText: string): Promise<ResumeProfile | null> {
  const client = getGeminiClient();

  if (!client) {
    return null;
  }

  const models = getGeminiModels();
  const response = await client.models.generateContent({
    model: models.parser,
    contents: buildStoryExtractionPrompt(resumeText),
    config: {
      responseMimeType: "application/json",
      responseSchema: profileExtractionJsonSchema,
      temperature: 0.3
    }
  });

  const parsed = profileExtractionSchema.safeParse(parseJsonText(response.text || "{}"));

  if (!parsed.success) {
    return null;
  }

  return {
    id: buildProfileId(),
    fullName: parsed.data.fullName,
    headline: parsed.data.headline,
    rawText: resumeText,
    stories: normalizeStories(parsed.data.stories),
    createdAt: new Date().toISOString(),
    userId: null
  };
}

export async function generateAnswersWithAI(question: string, stories: Story[]): Promise<AnswerVariant[] | null> {
  const client = getGeminiClient();

  if (!client) {
    return null;
  }

  const models = getGeminiModels();
  const storyContext = JSON.stringify(stories, null, 2);
  const response = await client.models.generateContent({
    model: models.text,
    contents: buildAnswerGenerationPrompt(question, storyContext),
    config: {
      responseMimeType: "application/json",
      responseSchema: answerSetJsonSchema,
      temperature: 0.5
    }
  });

  const parsed = answerSetSchema.safeParse(parseJsonText(response.text || "{}"));
  return parsed.success ? parsed.data.answers : null;
}
