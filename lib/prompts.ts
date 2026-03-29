export function buildStoryExtractionPrompt(resumeText: string) {
  return `You are an interview coach helping a tech candidate prepare for behavioral interviews.
Extract a concise candidate profile and up to 8 reusable STAR stories from the resume below.
Use only information supported by the resume.
Prefer measurable results, technologies used, and ownership details.
Each story must be reusable across common behavioral themes.
Return structured data only.\n\nResume:\n${resumeText}`;
}

export function buildAnswerGenerationPrompt(question: string, storyContext: string) {
  return `You are generating behavioral interview answers for a tech candidate.
Use the STAR method and produce exactly three distinct answers with tones: confident, conversational, and concise.
Each answer should sound natural, specific, and grounded in the candidate's experience.
Do not invent metrics that are not in the source stories.
Make the candidate's personal contribution clear.
Return structured data only.\n\nQuestion: ${question}\n\nStory context:\n${storyContext}`;
}
