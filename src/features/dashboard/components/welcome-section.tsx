"use client";

import Link from "next/link";
import { m } from "framer-motion";
import { History, Sparkles } from "lucide-react";

import { Button } from "@/components/ui";

type WelcomeSectionProps = {
  userName: string;
};

export function WelcomeSection({ userName }: WelcomeSectionProps) {
  return (
    <m.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-primary/10 via-background to-violet-500/5 p-6 sm:p-8"
    >
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl" />

      <m.div
        animate={{ opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent"
      />

      <div className="relative z-10">
        <p className="text-sm font-medium text-primary">Welcome back,</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
          {userName}
        </h1>
        <p className="mt-2 max-w-lg text-sm text-muted-foreground sm:text-base">
          Ready to generate another client-ready report?
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button size="lg" className="gap-2 shadow-glow-sm" asChild>
            <Link href="/upload">
              <Sparkles className="h-4 w-4" />
              Generate New Report
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="gap-2 border-premium" asChild>
            <Link href="/history">
              <History className="h-4 w-4" />
              View History
            </Link>
          </Button>
        </div>
      </div>
    </m.section>
  );
}
