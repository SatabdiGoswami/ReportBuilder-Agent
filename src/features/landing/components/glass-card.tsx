import type { ReactNode } from "react";

import { cn } from "@/utils";

type GlassCardProps = {
  children: ReactNode;
  className?: string;
  hover?: boolean;
};

export function GlassCard({ children, className, hover = false }: GlassCardProps) {
  return (
    <div
      className={cn(
        "glass-panel rounded-2xl",
        hover &&
          "transition-all duration-300 hover:border-white/[0.12] hover:bg-white/[0.05] hover:shadow-glow-sm",
        className,
      )}
    >
      {children}
    </div>
  );
}
