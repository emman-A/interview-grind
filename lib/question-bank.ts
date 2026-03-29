import { Question } from "@/lib/types";

export const QUESTION_BANK: Question[] = [
  { id: "tell-me-about-yourself", category: "Core", prompt: "Tell me about yourself.", tags: ["communication", "growth"] },
  { id: "challenging-project", category: "Projects", prompt: "Tell me about a challenging project you worked on.", tags: ["problem-solving", "deadline"] },
  { id: "failure", category: "Growth", prompt: "Describe a time you failed and what you learned.", tags: ["failure", "growth"] },
  { id: "teamwork", category: "Collaboration", prompt: "Tell me about a time you worked effectively on a team.", tags: ["teamwork", "communication"] },
  { id: "conflict", category: "Collaboration", prompt: "Describe a conflict with a teammate and how you handled it.", tags: ["conflict", "communication"] },
  { id: "leadership", category: "Leadership", prompt: "Tell me about a time you showed leadership.", tags: ["leadership", "initiative"] },
  { id: "ambiguity", category: "Execution", prompt: "Describe a time you had to work with ambiguity.", tags: ["ambiguity", "problem-solving"] },
  { id: "deadline", category: "Execution", prompt: "Tell me about a time you had to deliver under pressure.", tags: ["deadline", "initiative"] },
  { id: "feedback", category: "Growth", prompt: "Tell me about a time you received difficult feedback.", tags: ["growth", "communication"] },
  { id: "learning", category: "Growth", prompt: "Describe a time you had to learn a new technology quickly.", tags: ["growth", "problem-solving"] },
  { id: "priorities", category: "Execution", prompt: "How have you managed multiple priorities at once?", tags: ["deadline", "ambiguity"] },
  { id: "initiative", category: "Leadership", prompt: "Tell me about a time you took initiative without being asked.", tags: ["initiative", "leadership"] }
];
