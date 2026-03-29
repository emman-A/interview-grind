import { Story, StoryTheme } from "@/lib/types";

const themeMap: Record<string, StoryTheme[]> = {
  leadership: ["leadership", "initiative", "communication"],
  lead: ["leadership", "initiative"],
  team: ["teamwork", "communication"],
  conflict: ["conflict", "communication"],
  failed: ["failure", "growth"],
  improve: ["growth", "problem-solving"],
  reduced: ["problem-solving", "deadline"],
  built: ["initiative", "problem-solving"],
  launched: ["leadership", "initiative"],
  mentored: ["leadership", "growth", "communication"],
  organized: ["leadership", "communication"],
  shipped: ["deadline", "problem-solving"],
  partnered: ["teamwork", "communication"]
};

function inferThemes(text: string): StoryTheme[] {
  const found = new Set<StoryTheme>();

  for (const [token, themes] of Object.entries(themeMap)) {
    if (text.toLowerCase().includes(token)) {
      themes.forEach((theme) => found.add(theme));
    }
  }

  if (found.size === 0) {
    found.add("problem-solving");
    found.add("communication");
  }

  return [...found];
}

function extractSkills(text: string): string[] {
  const dictionary = [
    "React",
    "TypeScript",
    "Next.js",
    "Supabase",
    "Tailwind",
    "Node.js",
    "Python",
    "FastAPI",
    "PostgreSQL",
    "dashboard",
    "analytics"
  ];

  return dictionary.filter((skill) => text.toLowerCase().includes(skill.toLowerCase()));
}

function buildStory(id: number, title: string, bullets: string[]): Story {
  const joined = bullets.join(" ");
  const resultLine =
    bullets.find((line) => /\d|percent|users|attendees|reduced|increased|improved|shipped/i.test(line)) ??
    bullets[bullets.length - 1] ??
    "Delivered a useful outcome and learned how to explain the impact clearly.";

  return {
    id: `story-${id}`,
    title,
    situation: bullets[0] ?? "A meaningful project or responsibility from the resume needed ownership.",
    task: bullets[1] ?? "Define the goal, scope the work, and deliver something measurable.",
    actions: bullets.slice(0, 3),
    result: resultLine,
    impact: resultLine,
    skills: extractSkills(joined),
    themes: inferThemes(joined)
  };
}

function isSectionHeading(line: string) {
  return /^(education|experience|projects|leadership|skills|activities|awards)$/i.test(line.replace(/:$/, ""));
}

function isBullet(line: string) {
  return /^[-*]\s+/.test(line);
}

function normalizeBullet(line: string) {
  return line.replace(/^[-*]\s+/, "");
}

export function parseResumeToStories(resumeText: string): Story[] {
  const lines = resumeText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const stories: Story[] = [];
  let currentTitle = "";
  let bullets: string[] = [];
  let id = 1;

  const flush = () => {
    if (currentTitle && bullets.length) {
      stories.push(buildStory(id, currentTitle, bullets));
      id += 1;
    }
  };

  for (const line of lines) {
    if (!isBullet(line) && !isSectionHeading(line) && /[A-Za-z]/.test(line)) {
      if (currentTitle && bullets.length) {
        flush();
        bullets = [];
      }

      currentTitle = line.replace(/:$/, "");
      continue;
    }

    if (isBullet(line)) {
      bullets.push(normalizeBullet(line));
    }
  }

  flush();

  return stories.slice(0, 8);
}
