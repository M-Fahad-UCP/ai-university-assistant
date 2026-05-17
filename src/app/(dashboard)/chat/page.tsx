import { createClient } from "@/lib/supabase/server";
import { getProfile, getUserChats, getChatMessages } from "@/lib/supabase/queries";
import { Navbar } from "@/components/layout/navbar";
import { ChatWindow } from "@/components/chat/chat-window";
import { ChatSidebar } from "@/components/chat/chat-sidebar";
import type { ChatMessage } from "@/types";

export const metadata = { title: "AI Chat" };

interface ChatPageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function ChatPage({ searchParams }: ChatPageProps) {
  const { id: chatId } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [profile, chats, rawMessages] = await Promise.all([
    getProfile(user.id),
    getUserChats(user.id),
    chatId ? getChatMessages(chatId) : Promise.resolve([]),
  ]);

  const initialMessages: ChatMessage[] = rawMessages.map((m) => ({
    id: m.id,
    role: m.role as "user" | "assistant",
    content: m.content,
    created_at: m.created_at,
  }));

  return (
    <div className="flex flex-col h-full">
      <Navbar title="AI Chat" profile={profile} />
      <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
        <ChatSidebar chats={chats} activeChatId={chatId} />
        <div className="flex-1 overflow-hidden min-h-0">
          <ChatWindow
            key={chatId ?? "new"}
            chatType="general"
            initialChatId={chatId}
            initialMessages={initialMessages}
            placeholder="Ask me any academic question — concepts, explanations, study tips..."
          />
        </div>
      </div>
    </div>
  );
}
