"use client";

import { useState } from "react";
import { Plus, Bot, Calendar, Trash2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatWindow } from "@/components/chat/chat-window";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatTime, filterTimetableByDay } from "@/lib/utils";
import { toast } from "sonner";
import type { TimetableEntry, DayOfWeek } from "@/types";
import { TimetableForm } from "./timetable-form";
import { cn } from "@/lib/utils";

const DAYS: DayOfWeek[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

interface TimetableViewProps {
  initialEntries: TimetableEntry[];
}

export function TimetableView({ initialEntries }: TimetableViewProps) {
  const [entries, setEntries] = useState<TimetableEntry[]>(initialEntries);
  const [view, setView] = useState<"grid" | "chat">("grid");
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimetableEntry | null>(null);

  const handleSaveEntry = async (data: Omit<TimetableEntry, "id" | "user_id" | "created_at" | "updated_at">) => {
    try {
      if (editingEntry) {
        const res = await fetch("/api/timetable", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingEntry.id, ...data }),
        });
        if (!res.ok) throw new Error();
        setEntries((prev) =>
          prev.map((e) => (e.id === editingEntry.id ? { ...e, ...data } : e))
        );
        toast.success("Class updated");
      } else {
        const res = await fetch("/api/timetable", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error();
        const { entry } = await res.json();
        setEntries((prev) => [...prev, entry]);
        toast.success("Class added");
      }
      setShowForm(false);
      setEditingEntry(null);
    } catch {
      toast.error("Failed to save class");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this class?")) return;
    try {
      await fetch(`/api/timetable?id=${id}`, { method: "DELETE" });
      setEntries((prev) => prev.filter((e) => e.id !== id));
      toast.success("Class removed");
    } catch {
      toast.error("Failed to remove class");
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 border-b bg-background flex-wrap">
        <div className="flex rounded-lg border overflow-hidden">
          <button
            onClick={() => setView("grid")}
            className={cn(
              "px-4 py-1.5 text-sm flex items-center gap-1.5 transition-colors",
              view === "grid" ? "bg-primary text-primary-foreground" : "hover:bg-muted"
            )}
          >
            <Calendar className="w-4 h-4" />
            Schedule
          </button>
          <button
            onClick={() => setView("chat")}
            className={cn(
              "px-4 py-1.5 text-sm flex items-center gap-1.5 transition-colors",
              view === "chat" ? "bg-primary text-primary-foreground" : "hover:bg-muted"
            )}
          >
            <Bot className="w-4 h-4" />
            Ask AI
          </button>
        </div>

        {view === "grid" && (
          <Button
            size="sm"
            className="ml-auto gap-1"
            onClick={() => { setEditingEntry(null); setShowForm(true); }}
          >
            <Plus className="w-4 h-4" />
            Add Class
          </Button>
        )}
      </div>

      {view === "chat" ? (
        <div className="flex-1 overflow-hidden">
          <ChatWindow
            chatType="timetable"
            placeholder={`Ask: "What classes do I have tomorrow?" or "Show today's schedule"`}
          />
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          {showForm && (
            <Card className="mb-4">
              <CardContent className="pt-4">
                <TimetableForm
                  initialData={editingEntry ?? undefined}
                  onSave={handleSaveEntry}
                  onCancel={() => { setShowForm(false); setEditingEntry(null); }}
                />
              </CardContent>
            </Card>
          )}

          {entries.length === 0 && !showForm ? (
            <div className="flex flex-col items-center justify-center h-64 gap-3">
              <Calendar className="w-12 h-12 text-muted-foreground" />
              <h3 className="font-medium">No classes added yet</h3>
              <p className="text-sm text-muted-foreground">Add your classes to see your weekly schedule</p>
              <Button onClick={() => setShowForm(true)} size="sm">
                <Plus className="w-4 h-4 mr-1" /> Add First Class
              </Button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {DAYS.map((day) => {
                const dayEntries = filterTimetableByDay(entries, day);
                return (
                  <div key={day} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold">{day}</h3>
                      <Badge variant="outline" className="text-xs ml-auto">
                        {dayEntries.length}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      {dayEntries.length === 0 ? (
                        <div className="border border-dashed rounded-lg p-3 text-center">
                          <p className="text-xs text-muted-foreground">No classes</p>
                        </div>
                      ) : (
                        dayEntries.map((entry) => (
                          <Card key={entry.id} className="overflow-hidden">
                            <div
                              className="h-1"
                              style={{ backgroundColor: entry.color }}
                            />
                            <CardContent className="p-3">
                              <div className="flex items-start justify-between gap-1">
                                <p className="text-sm font-medium truncate flex-1">{entry.subject}</p>
                                <div className="flex gap-1">
                                  <button
                                    onClick={() => { setEditingEntry(entry); setShowForm(true); }}
                                    className="text-muted-foreground hover:text-primary"
                                  >
                                    <Pencil className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => handleDelete(entry.id)}
                                    className="text-muted-foreground hover:text-destructive"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                              <p className="text-xs text-muted-foreground mt-1">
                                {formatTime(entry.start_time)} – {formatTime(entry.end_time)}
                              </p>
                              {entry.room && (
                                <p className="text-xs text-muted-foreground">📍 {entry.room}</p>
                              )}
                              {entry.lecturer && (
                                <p className="text-xs text-muted-foreground">👤 {entry.lecturer}</p>
                              )}
                            </CardContent>
                          </Card>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
