"use client";

import { m } from "framer-motion";
import { Check, Loader2 } from "lucide-react";

import { cn } from "@/utils";

import type { ProcessingStep } from "../data/mock/steps";

type StepIndicatorProps = {
  step: ProcessingStep;
  index: number;
  currentIndex: number;
  isComplete: boolean;
  totalSteps: number;
};

export function StepIndicator({
  step,
  index,
  currentIndex,
  isComplete: pipelineComplete,
  totalSteps,
}: StepIndicatorProps) {
  const isDone = index < currentIndex || pipelineComplete;
  const isActive = index === currentIndex && !pipelineComplete;
  const isPending = index > currentIndex && !pipelineComplete;

  return (
    <m.li
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06 }}
      className="relative flex gap-4 pb-8 last:pb-0"
      aria-current={isActive ? "step" : undefined}
    >
      {!isPending && index < totalSteps - 1 && (
        <span
          className={cn(
            "absolute left-5 top-10 h-[calc(100%-2rem)] w-px",
            isDone ? "bg-primary/40" : "bg-white/[0.06]",
          )}
          aria-hidden="true"
        />
      )}

      <div
        className={cn(
          "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-2 transition-all duration-300",
          isDone && "bg-primary/20 text-primary ring-primary/30",
          isActive && "bg-primary text-primary-foreground ring-primary shadow-glow-sm",
          isPending && "bg-muted text-muted-foreground ring-white/[0.06]",
        )}
      >
        {isDone ? (
          <Check className="h-4 w-4" aria-hidden="true" />
        ) : isActive ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <span className="text-xs font-medium">{index + 1}</span>
        )}
      </div>

      <div className="min-w-0 flex-1 pt-1">
        <p
          className={cn(
            "text-sm font-medium transition-colors",
            isActive && "text-primary",
            isDone && "text-foreground",
            isPending && "text-muted-foreground",
          )}
        >
          {step.label}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {step.description}
        </p>
      </div>
    </m.li>
  );
}
