"use client";

import { m } from "framer-motion";
import { Sparkles } from "lucide-react";

import { Progress } from "@/components/ui";

type ProgressCardProps = {
  progress: number;
  remainingSeconds: number;
  currentStepLabel: string;
  isComplete: boolean;
};

export function ProgressCard({
  progress,
  remainingSeconds,
  currentStepLabel,
  isComplete,
}: ProgressCardProps) {
  return (
    <m.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel rounded-2xl p-6 sm:p-8"
      role="status"
      aria-live="polite"
      aria-label="Processing progress"
    >
      <div className="flex items-center gap-4">
        <m.div
          animate={{ rotate: isComplete ? 0 : 360 }}
          transition={{
            duration: 3,
            repeat: isComplete ? 0 : Infinity,
            ease: "linear",
          }}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/15 ring-1 ring-primary/30"
        >
          <Sparkles className="h-7 w-7 text-primary" aria-hidden="true" />
        </m.div>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold tracking-tight">
            {isComplete ? "Report ready!" : "AI agents at work"}
          </h2>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">
            {isComplete ? "Redirecting to preview..." : currentStepLabel}
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-semibold tabular-nums tracking-tight">
            {progress}%
          </p>
          {!isComplete && (
            <p className="text-xs text-muted-foreground">
              ~{remainingSeconds}s remaining
            </p>
          )}
        </div>
      </div>

      <div className="mt-6">
        <Progress value={progress} className="h-2" />
      </div>
    </m.div>
  );
}
