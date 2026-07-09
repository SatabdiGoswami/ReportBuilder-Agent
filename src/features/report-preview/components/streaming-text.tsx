"use client";

import { m } from "framer-motion";

type StreamingTextProps = {
  text: string;
  isActive?: boolean;
  className?: string;
};

export function StreamingText({ text, isActive, className }: StreamingTextProps) {
  if (!text) return null;

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={className}
    >
      <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-muted-foreground">
        {text}
        {isActive && (
          <m.span
            animate={{ opacity: [1, 0] }}
            transition={{ repeat: Infinity, duration: 0.8 }}
            className="ml-0.5 inline-block h-3 w-1.5 bg-primary"
            aria-hidden="true"
          />
        )}
      </pre>
    </m.div>
  );
}
