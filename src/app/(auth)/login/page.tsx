import { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { GraduationCap } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <div className="min-h-screen flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary flex-col justify-between p-12">
        <div className="flex items-center gap-3 text-primary-foreground">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </div>
          <span className="text-xl font-bold">AI University Assistant</span>
        </div>

        <div className="text-primary-foreground">
          <h2 className="text-4xl font-bold leading-tight">
            Your Academic AI Companion
          </h2>
          <p className="mt-4 text-primary-foreground/80 text-lg">
            Chat with lecture notes, manage your timetable, and get assignment
            help — all powered by AI.
          </p>

          <div className="mt-8 space-y-3">
            {[
              "📚 Chat with your PDF lecture notes",
              "🗓 Smart timetable management",
              "✍️ Assignment ideas & report outlines",
              "💬 24/7 academic Q&A assistant",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-primary-foreground/90">
                <div className="w-1.5 h-1.5 rounded-full bg-white/60" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-primary-foreground/50 text-sm">© 2026 AI University Assistant</p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-8">
        <div className="w-full max-w-md space-y-6 sm:space-y-8">
          <div className="text-center">
            <div className="flex lg:hidden items-center justify-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-primary-foreground" />
              </div>
            </div>
            <h1 className="text-2xl font-bold">Welcome back</h1>
            <p className="text-muted-foreground mt-1">Sign in to your account</p>
          </div>

          <LoginForm />

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-primary hover:underline font-medium">
              Sign up free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
