"use client";

import Link from "next/link";
import { m } from "framer-motion";
import { FileBarChart, Sparkles, Upload } from "lucide-react";

import { Button } from "@/components/ui";

type DashboardEmptyStateProps = {
  variant?: "full" | "table";
};

export function DashboardEmptyState({
  variant = "full",
}: DashboardEmptyStateProps) {
  if (variant === "table") {
    return (
      <div className="glass-panel flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted ring-1 ring-white/[0.06]">
          <FileBarChart className="h-7 w-7 text-muted-foreground" />
        </div>
        <h3 className="mt-4 text-lg font-semibold">No reports yet</h3>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Your generated reports will appear here once you create your first one.
        </p>
        <Button className="mt-6 gap-2" asChild>
          <Link href="/upload">
            <Sparkles className="h-4 w-4" />
            Generate First Report
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <m.section
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-2xl border border-dashed border-white/[0.1] bg-gradient-to-br from-primary/5 via-transparent to-violet-500/5 px-6 py-16 text-center sm:py-20"
    >
      <m.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/20"
      >
        <Upload className="h-9 w-9 text-primary" aria-hidden="true" />
      </m.div>

      <h2 className="mt-6 text-2xl font-semibold tracking-tight">
        No reports yet
      </h2>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">
        Upload your first CSV and let AI generate a professional report.
      </p>
      <Button size="lg" className="mt-8 gap-2 shadow-glow-sm" asChild>
        <Link href="/generate-report">
          <Sparkles className="h-4 w-4" />
          Generate First Report
        </Link>
      </Button>
    </m.section>
  );
}
