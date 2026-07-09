"use client";

import { m } from "framer-motion";
import { Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui";

type GenerateButtonProps = {
  disabled: boolean;
  isSubmitting?: boolean;
  onClick: () => void;
};

export function GenerateButton({
  disabled,
  isSubmitting,
  onClick,
}: GenerateButtonProps) {
  return (
    <m.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel rounded-2xl p-6 sm:p-8"
    >
      <div className="flex flex-col items-center text-center sm:flex-row sm:justify-between sm:text-left">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Ready to generate?
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {disabled
              ? "Upload a file and complete required fields to continue"
              : "Your report will be processed by our AI agents"}
          </p>
        </div>
        <Button
          type="button"
          size="lg"
          disabled={disabled || isSubmitting}
          onClick={onClick}
          className="mt-4 gap-2 shadow-glow-sm sm:mt-0 sm:min-w-[220px]"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Starting...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate AI Report
            </>
          )}
        </Button>
      </div>
    </m.div>
  );
}
