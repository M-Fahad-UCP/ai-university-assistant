"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MessageSquare, Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, truncateText } from "@/lib/utils";
import type { Chat } from "@/types";
import { toast } from "sonner";

interface ChatSidebarProps {
  chats: Chat[];
  activeChatId?: string;
}

export function ChatSidebar({ chats, activeChatId }: ChatSidebarProps) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDelete = async (e: React.MouseEvent, chatId: string) => {
    e.preventDefault();
    if (!confirm("Delete this chat?")) return;

    try {
      const res = await fetch(`/api/chat?id=${chatId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Chat deleted");
      if (activeChatId === chatId) router.push("/chat");
      else router.refresh();
    } catch {
      toast.error("Failed to delete chat");
    }
  };

  const generalChats = chats.filter((c) => c.chat_type === "general");

  return (
    <aside className="md:w-64 md:flex-shrink-0 border-b md:border-b-0 md:border-r flex flex-col bg-muted/20 overflow-hidden">
      {/* Mobile toggle bar */}
      <button
        onClick={() => setMobileOpen((v) => !v)}
        className="md:hidden flex items-center gap-2 px-4 py-2 text-sm text-muted-foreground hover:bg-muted/40 transition-colors w-full"
      >
        {mobileOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        <span>Chat history ({generalChats.length})</span>
      </button>

      <div className={cn("flex-col md:flex", mobileOpen ? "flex" : "hidden md:flex")}>
        <div className="p-3 border-b">
          <Link href="/chat">
            <Button className="w-full gap-2" size="sm">
              <Plus className="w-4 h-4" />
              New Chat
            </Button>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-0.5 max-h-[40vh] md:max-h-none">
          {generalChats.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-8">No chats yet</p>
          ) : (
            generalChats.map((chat) => (
              <Link key={chat.id} href={`/chat?id=${chat.id}`}>
                <div
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm group transition-colors",
                    activeChatId === chat.id
                      ? "bg-primary/10 text-primary"
                      : "hover:bg-muted text-foreground"
                  )}
                >
                  <MessageSquare className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="flex-1 truncate">{truncateText(chat.title, 28)}</span>
                  <button
                    onClick={(e) => handleDelete(e, chat.id)}
                    className="md:opacity-0 md:group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </aside>
  );
}
