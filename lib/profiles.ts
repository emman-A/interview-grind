import { parseResumeToStories } from "@/lib/resume-parser";
import { extractProfileWithAI } from "@/lib/ai";
import { ResumeProfile } from "@/lib/types";

function inferName(rawText: string) {
  const firstLine = rawText.split(/\r?\n/).map((line) => line.trim()).find(Boolean);
  return firstLine || "Candidate";
}

function inferHeadline(rawText: string) {
  const lowered = rawText.toLowerCase();

  if (lowered.includes("software") || lowered.includes("engineer")) {
    return "Aspiring software engineer preparing personalized interview stories.";
  }

  if (lowered.includes("data")) {
    return "Data-focused candidate preparing STAR responses from project work.";
  }

  return "Tech candidate building a reusable behavioral interview story bank.";
}

function buildFallbackProfile(rawText: string, userId: string | null): ResumeProfile {
  return {
    id: `profile-${Date.now()}`,
    userId,
    fullName: inferName(rawText),
    headline: inferHeadline(rawText),
    rawText,
    stories: parseResumeToStories(rawText),
    createdAt: new Date().toISOString()
  };
}

export async function buildResumeProfile(rawText: string, userId: string | null): Promise<ResumeProfile> {
  const aiProfile = await extractProfileWithAI(rawText).catch(() => null);

  if (aiProfile) {
    return {
      ...aiProfile,
      userId
    };
  }

  return buildFallbackProfile(rawText, userId);
}
