"use client";

import { Bell, Search, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Profile } from "@/types";
import { useMobileNav } from "./mobile-nav-context";

interface NavbarProps {
  title: string;
  profile?: Profile | null;
}

export function Navbar({ title, profile }: NavbarProps) {
  const { open } = useMobileNav();

  return (
    <header className="h-14 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex items-center justify-between gap-2 px-3 sm:px-6">
      <div className="flex items-center gap-2 min-w-0">
        <button
          onClick={open}
          className="lg:hidden -ml-1 p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-base sm:text-lg font-semibold text-foreground truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
        <div className="hidden md:flex relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search..."
            className="pl-9 w-48 lg:w-64 h-9 bg-muted border-0 focus-visible:ring-1"
          />
        </div>

        <Button variant="ghost" size="icon" className="relative hidden sm:inline-flex">
          <Bell className="w-5 h-5" />
        </Button>

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-medium flex-shrink-0">
            {profile?.full_name?.[0]?.toUpperCase() ?? profile?.email?.[0]?.toUpperCase() ?? "U"}
          </div>
          <div className="hidden md:flex flex-col min-w-0">
            <span className="text-sm font-medium leading-none truncate">{profile?.full_name ?? "Student"}</span>
            <span className="text-xs text-muted-foreground truncate">{profile?.university ?? "University"}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
