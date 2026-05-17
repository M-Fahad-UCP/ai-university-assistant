import { createClient } from "@/lib/supabase/server";
import { getProfile, getUserChats, getTimetableEntries, getAssignments } from "@/lib/supabase/queries";
import { Navbar } from "@/components/layout/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  MessageSquare,
  FileText,
  Calendar,
  BookOpen,
  ArrowRight,
  Clock,
} from "lucide-react";
import { formatTime, getTodayDayName, filterTimetableByDay, formatRelativeDate } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [profile, chats, timetable, assignments] = await Promise.all([
    getProfile(user.id),
    getUserChats(user.id),
    getTimetableEntries(user.id),
    getAssignments(user.id),
  ]);

  const today = getTodayDayName();
  const todayClasses = filterTimetableByDay(timetable, today);
  const pendingAssignments = assignments.filter((a) => a.status !== "done").slice(0, 3);
  const recentChats = chats.slice(0, 4);

  const quickActions = [
    {
      href: "/chat",
      icon: MessageSquare,
      title: "AI Chat",
      description: "Ask academic questions",
      color: "bg-blue-500",
    },
    {
      href: "/pdf",
      icon: FileText,
      title: "PDF Notes",
      description: "Chat with your notes",
      color: "bg-green-500",
    },
    {
      href: "/timetable",
      icon: Calendar,
      title: "Timetable",
      description: "Manage your schedule",
      color: "bg-purple-500",
    },
    {
      href: "/assignment",
      icon: BookOpen,
      title: "Assignments",
      description: "Get assignment help",
      color: "bg-orange-500",
    },
  ];

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <Navbar title="Dashboard" profile={profile} />

      <div className="flex-1 p-4 sm:p-6 space-y-4 sm:space-y-6">
        {/* Welcome header */}
        <div>
          <h2 className="text-xl sm:text-2xl font-bold">
            Good {getGreeting()},{" "}
            <span className="text-primary">
              {profile?.full_name?.split(" ")[0] ?? "Student"}
            </span>{" "}
            👋
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            {profile?.course && profile?.university
              ? `${profile.course} · ${profile.university}`
              : "Welcome to your AI University Assistant"}
          </p>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {quickActions.map(({ href, icon: Icon, title, description, color }) => (
            <Link key={href} href={href}>
              <Card className="hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer h-full">
                <CardContent className="p-4">
                  <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center mb-3`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <p className="font-semibold text-sm">{title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Today's classes */}
          <Card className="md:col-span-2 lg:col-span-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                Today's Classes
                <Badge variant="outline" className="ml-auto text-xs">{today}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {todayClasses.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground">No classes today 🎉</p>
                  <Link href="/timetable" className="text-xs text-primary hover:underline mt-1 block">
                    Set up timetable →
                  </Link>
                </div>
              ) : (
                todayClasses.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center gap-3 p-2 rounded-lg bg-muted/50"
                  >
                    <div
                      className="w-1 h-10 rounded-full flex-shrink-0"
                      style={{ backgroundColor: entry.color }}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{entry.subject}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatTime(entry.start_time)} – {formatTime(entry.end_time)}
                        {entry.room && ` · ${entry.room}`}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Pending assignments */}
          <Card className="md:col-span-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />
                Assignments
                <Link href="/assignment" className="ml-auto">
                  <ArrowRight className="w-4 h-4 text-muted-foreground hover:text-primary transition-colors" />
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {pendingAssignments.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground">No pending assignments</p>
                  <Link href="/assignment" className="text-xs text-primary hover:underline mt-1 block">
                    Add one →
                  </Link>
                </div>
              ) : (
                pendingAssignments.map((a) => (
                  <div key={a.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{a.title}</p>
                      {a.due_date && (
                        <p className="text-xs text-muted-foreground">
                          Due: {formatRelativeDate(a.due_date)}
                        </p>
                      )}
                    </div>
                    <Badge
                      variant={a.status === "in_progress" ? "default" : "outline"}
                      className="text-xs flex-shrink-0"
                    >
                      {a.status === "in_progress" ? "In Progress" : "Todo"}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Recent chats */}
          <Card className="md:col-span-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-primary" />
                Recent Chats
                <Link href="/chat" className="ml-auto">
                  <ArrowRight className="w-4 h-4 text-muted-foreground hover:text-primary transition-colors" />
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {recentChats.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground">No chats yet</p>
                  <Link href="/chat" className="text-xs text-primary hover:underline mt-1 block">
                    Start chatting →
                  </Link>
                </div>
              ) : (
                recentChats.map((chat) => (
                  <Link key={chat.id} href={`/chat?id=${chat.id}`}>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                      <MessageSquare className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <p className="text-sm truncate">{chat.title}</p>
                    </div>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: "Total Chats", value: chats.length, icon: "💬" },
            { label: "PDFs Uploaded", value: 0, icon: "📄" },
            { label: "Classes Today", value: todayClasses.length, icon: "🎓" },
            { label: "Assignments", value: assignments.length, icon: "📚" },
          ].map(({ label, value, icon }) => (
            <Card key={label}>
              <CardContent className="p-4 flex items-center gap-3">
                <span className="text-2xl">{icon}</span>
                <div>
                  <p className="text-2xl font-bold">{value}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 18) return "afternoon";
  return "evening";
}
