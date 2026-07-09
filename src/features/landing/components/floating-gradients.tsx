"use client";

import { m } from "framer-motion";

import { cn } from "@/utils";

type FloatingGradientsProps = {
  className?: string;
};

export function FloatingGradients({ className }: FloatingGradientsProps) {
  return (
    <div
      className={cn("pointer-events-none fixed inset-0 -z-10 overflow-hidden", className)}
      aria-hidden="true"
    >
      <m.div
        className="absolute -left-[20%] top-[10%] h-[500px] w-[500px] rounded-full bg-primary/20 blur-[120px]"
        animate={{
          x: [0, 40, 0],
          y: [0, -30, 0],
          scale: [1, 1.1, 1],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
      <m.div
        className="absolute -right-[10%] top-[30%] h-[400px] w-[400px] rounded-full bg-blue-500/15 blur-[100px]"
        animate={{
          x: [0, -50, 0],
          y: [0, 40, 0],
          scale: [1, 1.15, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <m.div
        className="absolute bottom-[10%] left-[30%] h-[350px] w-[350px] rounded-full bg-violet-600/10 blur-[90px]"
        animate={{
          x: [0, 30, 0],
          y: [0, -20, 0],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_0%,hsl(var(--background))_100%)]" />
    </div>
  );
}
