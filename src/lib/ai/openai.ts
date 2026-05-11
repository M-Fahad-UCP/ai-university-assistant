import OpenAI from "openai";

// Groq uses the OpenAI-compatible API — zero SDK changes needed
let client: OpenAI | null = null;

export function getOpenAIClient(): OpenAI {
  if (!client) {
    client = new OpenAI({
      apiKey: process.env.GROQ_API_KEY!,
      baseURL: "https://api.groq.com/openai/v1",
    });
  }
  return client;
}

export const CHAT_MODEL = process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile";
export const EMBEDDING_MODEL = "text-embedding-3-small"; // kept for future use

export async function createEmbedding(text: string): Promise<number[]> {
  // Groq does not support embeddings — return empty array (RAG falls back to full text)
  console.warn("[Embeddings] Groq does not support embeddings. Using full-text fallback.");
  return [];
}
