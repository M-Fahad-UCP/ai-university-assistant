import { getOpenAIClient, CHAT_MODEL } from "./openai";
import type { AssignmentIdea } from "@/types";

export interface AssignmentIdeasRequest {
  subject: string;
  level: string;
  description?: string;
  count?: number;
}

export async function generateAssignmentIdeas(
  req: AssignmentIdeasRequest
): Promise<AssignmentIdea[]> {
  const openai = getOpenAIClient();

  const prompt = `Generate ${req.count ?? 5} creative and practical assignment/project ideas for a university student.

Subject: ${req.subject}
Academic Level: ${req.level}
${req.description ? `Additional context: ${req.description}` : ""}

Return a JSON array with exactly this structure:
[
  {
    "title": "Project title",
    "description": "2-3 sentence description of what the project involves and what the student will learn",
    "difficulty": "Easy" | "Medium" | "Hard",
    "estimatedTime": "e.g. 1 week, 2-3 days"
  }
]

Only return valid JSON, no markdown fences.`;

  const response = await openai.chat.completions.create({
    model: CHAT_MODEL,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.8,
    response_format: { type: "json_object" },
  });

  try {
    const raw = response.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw);
    // Handle both { ideas: [...] } and direct array responses
    const ideas = Array.isArray(parsed) ? parsed : parsed.ideas ?? parsed.projects ?? [];
    return ideas as AssignmentIdea[];
  } catch {
    return [];
  }
}

export async function generateReportOutline(
  title: string,
  subject: string,
  description: string
): Promise<string> {
  const openai = getOpenAIClient();

  const response = await openai.chat.completions.create({
    model: CHAT_MODEL,
    messages: [
      {
        role: "user",
        content: `Create a detailed report outline for the following university assignment:

Title: ${title}
Subject: ${subject}
Description: ${description}

Generate a comprehensive markdown outline with:
- Abstract/Introduction
- Objectives
- Literature Review
- Methodology
- Main sections (at least 4)
- Results/Discussion
- Conclusion
- References format

Use proper markdown with headings and bullet points.`,
      },
    ],
    temperature: 0.7,
    max_tokens: 1500,
  });

  return response.choices[0]?.message?.content ?? "Unable to generate outline.";
}
