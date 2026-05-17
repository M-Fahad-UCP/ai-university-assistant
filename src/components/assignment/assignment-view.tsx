"use client";

import { useState } from "react";
import {
  Plus, Bot, ListTodo, Sparkles, FileText,
  CheckCircle2, Circle, Clock, Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChatWindow } from "@/components/chat/chat-window";
import { formatRelativeDate } from "@/lib/utils";
import { toast } from "sonner";
import type { Assignment, AssignmentIdea, AssignmentStatus } from "@/types";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

interface AssignmentViewProps {
  initialAssignments: Assignment[];
}

type TabView = "list" | "ai-chat" | "ideas" | "outline";

export function AssignmentView({ initialAssignments }: AssignmentViewProps) {
  const [assignments, setAssignments] = useState<Assignment[]>(initialAssignments);
  const [activeTab, setActiveTab] = useState<TabView>("list");
  const [showAddForm, setShowAddForm] = useState(false);
  const [ideas, setIdeas] = useState<AssignmentIdea[]>([]);
  const [outline, setOutline] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [newAssignment, setNewAssignment] = useState({
    title: "", description: "", subject: "", due_date: "",
  });
  const [ideaForm, setIdeaForm] = useState({ subject: "", level: "Undergraduate", description: "" });
  const [outlineForm, setOutlineForm] = useState({ title: "", subject: "", description: "" });

  const handleAddAssignment = async () => {
    if (!newAssignment.title.trim()) return;
    try {
      const res = await fetch("/api/assignment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newAssignment, status: "todo" }),
      });
      const { assignment } = await res.json();
      setAssignments((prev) => [assignment, ...prev]);
      setNewAssignment({ title: "", description: "", subject: "", due_date: "" });
      setShowAddForm(false);
      toast.success("Assignment added");
    } catch {
      toast.error("Failed to add assignment");
    }
  };

  const handleStatusChange = async (id: string, status: AssignmentStatus) => {
    try {
      await fetch("/api/assignment", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      setAssignments((prev) => prev.map((a) => a.id === id ? { ...a, status } : a));
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this assignment?")) return;
    try {
      await fetch(`/api/assignment?id=${id}`, { method: "DELETE" });
      setAssignments((prev) => prev.filter((a) => a.id !== id));
      toast.success("Assignment deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  const handleGenerateIdeas = async () => {
    if (!ideaForm.subject) { toast.error("Enter a subject"); return; }
    setIsGenerating(true);
    try {
      const res = await fetch("/api/assignment", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate-ideas", ...ideaForm }),
      });
      const { ideas: newIdeas } = await res.json();
      setIdeas(newIdeas);
    } catch {
      toast.error("Failed to generate ideas");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateOutline = async () => {
    if (!outlineForm.title) { toast.error("Enter a title"); return; }
    setIsGenerating(true);
    try {
      const res = await fetch("/api/assignment", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate-outline", ...outlineForm }),
      });
      const { outline: newOutline } = await res.json();
      setOutline(newOutline);
    } catch {
      toast.error("Failed to generate outline");
    } finally {
      setIsGenerating(false);
    }
  };

  const tabs = [
    { id: "list" as TabView, icon: ListTodo, label: "Assignments" },
    { id: "ai-chat" as TabView, icon: Bot, label: "AI Chat" },
    { id: "ideas" as TabView, icon: Sparkles, label: "Ideas" },
    { id: "outline" as TabView, icon: FileText, label: "Outline" },
  ];

  const statusIcon = (status: AssignmentStatus) => {
    if (status === "done") return <CheckCircle2 className="w-4 h-4 text-green-500" />;
    if (status === "in_progress") return <Clock className="w-4 h-4 text-yellow-500" />;
    return <Circle className="w-4 h-4 text-muted-foreground" />;
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Tab bar */}
      <div className="flex gap-1 p-2 sm:p-3 border-b bg-background overflow-x-auto">
        {tabs.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              "flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap",
              activeTab === id
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted"
            )}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === "ai-chat" && (
          <ChatWindow
            chatType="assignment"
            placeholder="Ask for assignment ideas, report structure, project topics..."
          />
        )}

        {activeTab === "list" && (
          <div className="h-full overflow-y-auto p-3 sm:p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Your Assignments</h2>
              <Button size="sm" onClick={() => setShowAddForm(!showAddForm)} className="gap-1">
                <Plus className="w-4 h-4" />
                Add
              </Button>
            </div>

            {showAddForm && (
              <Card>
                <CardContent className="pt-4 space-y-3">
                  <Input
                    placeholder="Assignment title *"
                    value={newAssignment.title}
                    onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder="Subject"
                      value={newAssignment.subject}
                      onChange={(e) => setNewAssignment({ ...newAssignment, subject: e.target.value })}
                    />
                    <Input
                      type="date"
                      value={newAssignment.due_date}
                      onChange={(e) => setNewAssignment({ ...newAssignment, due_date: e.target.value })}
                    />
                  </div>
                  <Textarea
                    placeholder="Description (optional)"
                    rows={2}
                    value={newAssignment.description}
                    onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleAddAssignment}>Save</Button>
                    <Button size="sm" variant="outline" onClick={() => setShowAddForm(false)}>Cancel</Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {assignments.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 gap-3">
                <ListTodo className="w-12 h-12 text-muted-foreground" />
                <p className="text-muted-foreground">No assignments yet. Add one above!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {assignments.map((a) => (
                  <Card key={a.id} className="overflow-hidden">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => {
                            const next: AssignmentStatus =
                              a.status === "todo" ? "in_progress"
                              : a.status === "in_progress" ? "done" : "todo";
                            handleStatusChange(a.id, next);
                          }}
                          className="mt-0.5 flex-shrink-0"
                        >
                          {statusIcon(a.status)}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className={cn(
                              "font-medium text-sm",
                              a.status === "done" && "line-through text-muted-foreground"
                            )}>
                              {a.title}
                            </p>
                            <button
                              onClick={() => handleDelete(a.id)}
                              className="text-muted-foreground hover:text-destructive flex-shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            {a.subject && <Badge variant="outline" className="text-xs">{a.subject}</Badge>}
                            {a.due_date && (
                              <span className="text-xs text-muted-foreground">
                                Due: {formatRelativeDate(a.due_date)}
                              </span>
                            )}
                          </div>
                          {a.description && (
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{a.description}</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "ideas" && (
          <div className="h-full overflow-y-auto p-3 sm:p-4 space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Generate Assignment Ideas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    placeholder="Subject *"
                    value={ideaForm.subject}
                    onChange={(e) => setIdeaForm({ ...ideaForm, subject: e.target.value })}
                  />
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={ideaForm.level}
                    onChange={(e) => setIdeaForm({ ...ideaForm, level: e.target.value })}
                  >
                    <option>Undergraduate</option>
                    <option>Postgraduate</option>
                    <option>PhD</option>
                    <option>Diploma</option>
                  </select>
                </div>
                <Textarea
                  placeholder="Additional context (optional)"
                  rows={2}
                  value={ideaForm.description}
                  onChange={(e) => setIdeaForm({ ...ideaForm, description: e.target.value })}
                />
                <Button onClick={handleGenerateIdeas} disabled={isGenerating} className="gap-2">
                  <Sparkles className="w-4 h-4" />
                  {isGenerating ? "Generating..." : "Generate 5 Ideas"}
                </Button>
              </CardContent>
            </Card>

            {ideas.length > 0 && (
              <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                {ideas.map((idea, i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-semibold text-sm">{idea.title}</h3>
                        <Badge
                          variant={
                            idea.difficulty === "Easy" ? "success"
                            : idea.difficulty === "Hard" ? "destructive"
                            : "default"
                          }
                          className="text-xs flex-shrink-0"
                        >
                          {idea.difficulty}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{idea.description}</p>
                      <p className="text-xs text-primary mt-2">⏱ {idea.estimatedTime}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "outline" && (
          <div className="h-full overflow-y-auto p-3 sm:p-4 space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Generate Report Outline</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Input
                  placeholder="Assignment title *"
                  value={outlineForm.title}
                  onChange={(e) => setOutlineForm({ ...outlineForm, title: e.target.value })}
                />
                <Input
                  placeholder="Subject"
                  value={outlineForm.subject}
                  onChange={(e) => setOutlineForm({ ...outlineForm, subject: e.target.value })}
                />
                <Textarea
                  placeholder="Brief description of the assignment"
                  rows={3}
                  value={outlineForm.description}
                  onChange={(e) => setOutlineForm({ ...outlineForm, description: e.target.value })}
                />
                <Button onClick={handleGenerateOutline} disabled={isGenerating} className="gap-2">
                  <FileText className="w-4 h-4" />
                  {isGenerating ? "Generating..." : "Generate Outline"}
                </Button>
              </CardContent>
            </Card>

            {outline && (
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Generated Outline</CardTitle>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => { navigator.clipboard.writeText(outline); toast.success("Copied!"); }}
                    >
                      Copy
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ReactMarkdown className="prose prose-sm dark:prose-invert max-w-none">
                    {outline}
                  </ReactMarkdown>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
