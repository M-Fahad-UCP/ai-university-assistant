import OpenAI from "openai";
import { getOpenAIClient, CHAT_MODEL } from "./openai";
import { SYSTEM_PROMPTS } from "./prompts";
import type { ChatMessage, TimetableEntry, ChatType } from "@/types";

export interface ChatServiceOptions {
  chatType: ChatType;
  pdfContext?: string;
  timetableEntries?: TimetableEntry[];
  history: ChatMessage[];
  userMessage: string;
}

export interface ChatServiceResponse {
  content: string;
  tokensUsed: number;
}

function buildSystemPrompt(
  chatType: ChatType,
  pdfContext?: string,
  timetableEntries?: TimetableEntry[]
): string {
  switch (chatType) {
    case "pdf":
      return SYSTEM_PROMPTS.pdf(pdfContext ?? "No document content available.");
    case "timetable":
      return SYSTEM_PROMPTS.timetable(timetableEntries ?? []);
    case "assignment":
      return SYSTEM_PROMPTS.assignment;
    default:
      return SYSTEM_PROMPTS.general;
  }
}

export async function getChatCompletion(
  options: ChatServiceOptions
): Promise<ChatServiceResponse> {
  const openai = getOpenAIClient();

  const systemPrompt = buildSystemPrompt(
    options.chatType,
    options.pdfContext,
    options.timetableEntries
  );

  // Build message history (limit to last 20 messages for token efficiency)
  const recentHistory = options.history.slice(-20);
  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: "system", content: systemPrompt },
    ...recentHistory.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    { role: "user", content: options.userMessage },
  ];

  const response = await openai.chat.completions.create({
    model: CHAT_MODEL,
    messages,
    temperature: 0.7,
    max_tokens: 2048,
  });

  const content = response.choices[0]?.message?.content ?? "I couldn't generate a response. Please try again.";
  const tokensUsed = response.usage?.total_tokens ?? 0;

  return { content, tokensUsed };
}

// Streaming version — returns a ReadableStream for real-time output
export async function streamChatCompletion(
  options: ChatServiceOptions
): Promise<ReadableStream<Uint8Array>> {
  const openai = getOpenAIClient();

  const systemPrompt = buildSystemPrompt(
    options.chatType,
    options.pdfContext,
    options.timetableEntries
  );

  const recentHistory = options.history.slice(-20);
  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: "system", content: systemPrompt },
    ...recentHistory.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    { role: "user", content: options.userMessage },
  ];

  const stream = await openai.chat.completions.create({
    model: CHAT_MODEL,
    messages,
    temperature: 0.7,
    max_tokens: 2048,
    stream: true,
  });

  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          const delta = chunk.choices[0]?.delta?.content;
          if (delta) {
            controller.enqueue(encoder.encode(delta));
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });
}

