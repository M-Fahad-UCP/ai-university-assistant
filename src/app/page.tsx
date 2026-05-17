import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  GraduationCap,
  MessageSquare,
  FileText,
  Calendar,
  BookOpen,
  Sparkles,
  ArrowRight,
  Bot,
  Shield,
  Zap,
} from "lucide-react";

export default function LandingPage() {
  const features = [
    {
      icon: MessageSquare,
      title: "AI Academic Chat",
      description: "Ask any academic question and get clear, structured answers instantly. Like having a personal tutor available 24/7.",
      color: "bg-blue-500",
    },
    {
      icon: FileText,
      title: "PDF Notes Chat",
      description: "Upload your lecture notes and chat with them. Get answers drawn directly from your own materials.",
      color: "bg-green-500",
    },
    {
      icon: Calendar,
      title: "Smart Timetable",
      description: "Add your class schedule and ask AI questions like 'What class do I have tomorrow?' in natural language.",
      color: "bg-purple-500",
    },
    {
      icon: BookOpen,
      title: "Assignment Helper",
      description: "Generate project ideas, create report outlines, structure your assignments, and get writing guidance.",
      color: "bg-orange-500",
    },
  ];

  const stats = [
    { label: "Students helped", value: "10,000+" },
    { label: "Questions answered", value: "500K+" },
    { label: "PDFs processed", value: "50K+" },
    { label: "Assignments guided", value: "25K+" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <header className="border-b sticky top-0 z-50 bg-background/95 backdrop-blur">
        <div className="container max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
              <GraduationCap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-base sm:text-lg truncate">AI University</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="sm:h-10 sm:px-4">Sign In</Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="sm:h-10 sm:px-4">
                <span className="hidden sm:inline">Get Started Free</span>
                <span className="sm:hidden">Sign Up</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container max-w-6xl mx-auto px-4 py-12 sm:py-16 md:py-24 text-center">
        <Badge variant="outline" className="mb-4 gap-1.5">
          <Sparkles className="w-3 h-3" />
          Powered by GPT-4o
        </Badge>

        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-4 sm:mb-6">
          Your AI-Powered
          <br />
          <span className="text-primary">University Companion</span>
        </h1>

        <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 sm:mb-10 px-2">
          Chat with your lecture notes, get instant answers to academic questions,
          manage your timetable, and crush every assignment — all in one place.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4 sm:px-0">
          <Link href="/signup" className="w-full sm:w-auto">
            <Button size="lg" className="gap-2 px-8 w-full sm:w-auto">
              Start Learning for Free
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
          <Link href="/login" className="w-full sm:w-auto">
            <Button size="lg" variant="outline" className="px-8 w-full sm:w-auto">
              Sign In
            </Button>
          </Link>
        </div>

        {/* Preview card */}
        <div className="mt-12 sm:mt-16 relative max-w-3xl mx-auto">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background z-10 bottom-0 h-24 rounded-b-2xl pointer-events-none" />
          <Card className="border shadow-2xl overflow-hidden">
            <div className="h-8 bg-muted flex items-center gap-2 px-4 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <span className="text-xs text-muted-foreground mx-auto truncate">AI University Assistant</span>
            </div>
            <CardContent className="p-4 sm:p-6 space-y-4 text-left">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                  <span className="text-sm">👤</span>
                </div>
                <div className="bg-primary text-primary-foreground rounded-2xl rounded-tl-sm px-4 py-2 text-sm max-w-[16rem] sm:max-w-xs">
                  Explain the concept of recursion in simple terms
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-muted border flex items-center justify-center flex-shrink-0">
                  <GraduationCap className="w-4 h-4 text-primary" />
                </div>
                <div className="bg-muted border rounded-2xl rounded-tl-sm px-4 py-3 text-sm max-w-[18rem] sm:max-w-sm">
                  <p className="font-medium mb-2">Great question! Recursion is when a function calls itself.</p>
                  <p className="text-muted-foreground">Think of it like Russian nesting dolls 🪆 — each doll opens to reveal a smaller one, until you reach the tiniest one (the base case)...</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y bg-muted/30 py-8 sm:py-12">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-center">
            {stats.map(({ label, value }) => (
              <div key={label}>
                <p className="text-2xl sm:text-3xl font-bold text-primary">{value}</p>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container max-w-6xl mx-auto px-4 py-16 sm:py-20 md:py-24">
        <div className="text-center mb-10 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-3 sm:mb-4">Everything you need to succeed</h2>
          <p className="text-muted-foreground text-base sm:text-lg max-w-xl mx-auto">
            One platform for all your academic AI needs
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
          {features.map(({ icon: Icon, title, description, color }) => (
            <Card key={title} className="p-5 sm:p-6 hover:shadow-md transition-shadow">
              <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-4`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2">{title}</h3>
              <p className="text-sm sm:text-base text-muted-foreground">{description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Why section */}
      <section className="bg-muted/30 py-16 sm:py-20 md:py-24 border-y">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="grid sm:grid-cols-3 gap-8 text-center">
            {[
              {
                icon: Bot,
                title: "Latest AI",
                desc: "Powered by GPT-4o — the most capable AI model available",
              },
              {
                icon: Shield,
                title: "Secure & Private",
                desc: "Your data is protected with Supabase Row-Level Security",
              },
              {
                icon: Zap,
                title: "Real-time Streaming",
                desc: "Responses stream in real-time for a natural chat experience",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                  <Icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{title}</h3>
                <p className="text-muted-foreground text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container max-w-6xl mx-auto px-4 py-16 sm:py-20 md:py-24 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold mb-3 sm:mb-4">Ready to study smarter?</h2>
        <p className="text-muted-foreground text-base sm:text-lg mb-6 sm:mb-8">
          Join thousands of students already using AI University Assistant
        </p>
        <Link href="/signup">
          <Button size="lg" className="gap-2 px-8 sm:px-10 w-full sm:w-auto max-w-xs">
            Get Started — It&apos;s Free
            <ArrowRight className="w-5 h-5" />
          </Button>
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container max-w-6xl mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2026 AI University Assistant · Built with Next.js, OpenAI & Supabase</p>
        </div>
      </footer>
    </div>
  );
}
