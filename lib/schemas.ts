import { z } from "zod";

export const storyThemeSchema = z.enum([
  "leadership",
  "teamwork",
  "conflict",
  "failure",
  "problem-solving",
  "initiative",
  "ambiguity",
  "deadline",
  "communication",
  "growth"
]);

export const storySchema = z.object({
  id: z.string(),
  title: z.string(),
  situation: z.string(),
  task: z.string(),
  actions: z.array(z.string()).min(1),
  result: z.string(),
  impact: z.string(),
  skills: z.array(z.string()),
  themes: z.array(storyThemeSchema).min(1)
});

export const profileExtractionSchema = z.object({
  fullName: z.string(),
  headline: z.string(),
  stories: z.array(storySchema).min(1).max(8)
});

export const answerVariantSchema = z.object({
  id: z.string(),
  tone: z.enum(["confident", "conversational", "concise"]),
  summary: z.string(),
  star: z.object({
    situation: z.string(),
    task: z.string(),
    action: z.string(),
    result: z.string()
  }),
  whyItWorks: z.string(),
  mistakesToAvoid: z.array(z.string()).min(1),
  audioScript: z.string()
});

export const answerSetSchema = z.object({
  answers: z.array(answerVariantSchema).length(3)
});

export const storyThemeJsonSchema = {
  type: "STRING",
  enum: [
    "leadership",
    "teamwork",
    "conflict",
    "failure",
    "problem-solving",
    "initiative",
    "ambiguity",
    "deadline",
    "communication",
    "growth"
  ]
} as const;

export const profileExtractionJsonSchema = {
  type: "OBJECT",
  properties: {
    fullName: { type: "STRING" },
    headline: { type: "STRING" },
    stories: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          id: { type: "STRING" },
          title: { type: "STRING" },
          situation: { type: "STRING" },
          task: { type: "STRING" },
          actions: {
            type: "ARRAY",
            items: { type: "STRING" }
          },
          result: { type: "STRING" },
          impact: { type: "STRING" },
          skills: {
            type: "ARRAY",
            items: { type: "STRING" }
          },
          themes: {
            type: "ARRAY",
            items: storyThemeJsonSchema
          }
        },
        required: ["id", "title", "situation", "task", "actions", "result", "impact", "skills", "themes"]
      }
    }
  },
  required: ["fullName", "headline", "stories"]
} as const;

export const answerSetJsonSchema = {
  type: "OBJECT",
  properties: {
    answers: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          id: { type: "STRING" },
          tone: {
            type: "STRING",
            enum: ["confident", "conversational", "concise"]
          },
          summary: { type: "STRING" },
          star: {
            type: "OBJECT",
            properties: {
              situation: { type: "STRING" },
              task: { type: "STRING" },
              action: { type: "STRING" },
              result: { type: "STRING" }
            },
            required: ["situation", "task", "action", "result"]
          },
          whyItWorks: { type: "STRING" },
          mistakesToAvoid: {
            type: "ARRAY",
            items: { type: "STRING" }
          },
          audioScript: { type: "STRING" }
        },
        required: ["id", "tone", "summary", "star", "whyItWorks", "mistakesToAvoid", "audioScript"]
      },
      minItems: 3,
      maxItems: 3
    }
  },
  required: ["answers"]
} as const;
