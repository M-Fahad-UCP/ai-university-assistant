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
        <div className="container max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">AI University</span>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/signup">
              <Button>Get Started Free</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container max-w-6xl mx-auto px-4 py-24 text-center">
        <Badge variant="outline" className="mb-4 gap-1.5">
          <Sparkles className="w-3 h-3" />
          Powered by GPT-4o
        </Badge>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
          Your AI-Powered
          <br />
          <span className="text-primary">University Companion</span>
        </h1>

        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
          Chat with your lecture notes, get instant answers to academic questions,
          manage your timetable, and crush every assignment — all in one place.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/signup">
            <Button size="lg" className="gap-2 px-8">
              Start Learning for Free
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="px-8">
              Sign In
            </Button>
          </Link>
        </div>

        {/* Preview card */}
        <div className="mt-16 relative max-w-3xl mx-auto">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background z-10 bottom-0 h-24 rounded-b-2xl" />
          <Card className="border shadow-2xl overflow-hidden">
            <div className="h-8 bg-muted flex items-center gap-2 px-4 border-b">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <span className="text-xs text-muted-foreground mx-auto">AI University Assistant</span>
            </div>
            <CardContent className="p-6 space-y-4 text-left">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                  <span className="text-sm">👤</span>
                </div>
                <div className="bg-primary text-primary-foreground rounded-2xl rounded-tl-sm px-4 py-2 text-sm max-w-xs">
                  Explain the concept of recursion in simple terms
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-muted border flex items-center justify-center flex-shrink-0">
                  <GraduationCap className="w-4 h-4 text-primary" />
                </div>
                <div className="bg-muted border rounded-2xl rounded-tl-sm px-4 py-3 text-sm max-w-sm">
                  <p className="font-medium mb-2">Great question! Recursion is when a function calls itself.</p>
                  <p className="text-muted-foreground">Think of it like Russian nesting dolls 🪆 — each doll opens to reveal a smaller one, until you reach the tiniest one (the base case)...</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y bg-muted/30 py-12">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map(({ label, value }) => (
              <div key={label}>
                <p className="text-3xl font-bold text-primary">{value}</p>
                <p className="text-sm text-muted-foreground mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container max-w-6xl mx-auto px-4 py-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Everything you need to succeed</h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            One platform for all your academic AI needs
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {features.map(({ icon: Icon, title, description, color }) => (
            <Card key={title} className="p-6 hover:shadow-md transition-shadow">
              <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-4`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{title}</h3>
              <p className="text-muted-foreground">{description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Why section */}
      <section className="bg-muted/30 py-24 border-y">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 text-center">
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
      <section className="container max-w-6xl mx-auto px-4 py-24 text-center">
        <h2 className="text-4xl font-bold mb-4">Ready to study smarter?</h2>
        <p className="text-muted-foreground text-lg mb-8">
          Join thousands of students already using AI University Assistant
        </p>
        <Link href="/signup">
          <Button size="lg" className="gap-2 px-10">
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
