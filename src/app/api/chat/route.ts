import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { streamChatCompletion } from "@/lib/ai/chat-service";
import { getPDFContext } from "@/lib/ai/pdf-service";
import { getTimetableEntries, getPDFById, saveMessage, createChat, getChatMessages, deleteChat, getUserChats } from "@/lib/supabase/queries";
import { generateChatTitle } from "@/lib/utils";
import type { ChatApiRequest, ChatMessage } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: ChatApiRequest = await request.json();
    const { message, chatId, chatType = "general", pdfId } = body;

    if (!message?.trim()) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    // Resolve or create the chat session
    let activeChatId = chatId;
    if (!activeChatId) {
      const newChat = await createChat(
        user.id,
        generateChatTitle(message),
        chatType,
        pdfId
      );
      activeChatId = newChat?.id;
    }

    if (!activeChatId) {
      return NextResponse.json({ error: "Failed to create chat" }, { status: 500 });
    }

    // Load message history
    const rawHistory = await getChatMessages(activeChatId);
    const history: ChatMessage[] = rawHistory.map((m) => ({
      id: m.id,
      role: m.role as "user" | "assistant",
      content: m.content,
      created_at: m.created_at,
    }));

    // Save the user's message immediately
    await saveMessage(activeChatId, user.id, "user", message);

    // Build context based on chat type
    let pdfContext: string | undefined;
    let timetableEntries;

    if (chatType === "pdf" && pdfId) {
      const pdf = await getPDFById(pdfId);
      if (pdf?.extracted_text) {
        pdfContext = await getPDFContext(
          pdfId,
          message,
          pdf.extracted_text,
          pdf.chunk_count > 0
        );
      }
    }

    if (chatType === "timetable") {
      timetableEntries = await getTimetableEntries(user.id);
    }

    // Stream the AI response
    const stream = await streamChatCompletion({
      chatType,
      pdfContext,
      timetableEntries,
      history,
      userMessage: message,
    });

    // We pipe the stream and collect the full content to save it
    const [streamForResponse, streamForSaving] = stream.tee();

    // Save assistant message after streaming completes (fire and forget)
    (async () => {
      const reader = streamForSaving.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        fullContent += decoder.decode(value);
      }
      if (fullContent && activeChatId) {
        await saveMessage(activeChatId, user.id, "assistant", fullContent);
      }
    })();

    return new NextResponse(streamForResponse, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Chat-Id": activeChatId,
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error) {
    console.error("[POST /api/chat]", error);

    // Surface OpenAI-specific errors clearly
    const err = error as { status?: number; code?: string; error?: { type?: string } };
    if (err?.code === "insufficient_quota") {
      return NextResponse.json(
        { error: "AI quota exceeded. Check your Groq API key at console.groq.com." },
        { status: 402 }
      );
    }
    if (err?.status === 401) {
      return NextResponse.json(
        { error: "Invalid API key. Check GROQ_API_KEY in .env.local." },
        { status: 401 }
      );
    }
    if (err?.status === 429) {
      return NextResponse.json(
        { error: "Rate limit reached. Groq free tier allows 14,400 req/day. Try again shortly." },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const chats = await getUserChats(user.id);
    return NextResponse.json({ chats });
  } catch (error) {
    console.error("[GET /api/chat]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Chat ID required" }, { status: 400 });
    await deleteChat(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/chat]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
