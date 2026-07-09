"use client";

import type { ReactNode } from "react";
import { m } from "framer-motion";

import { FloatingGradients } from "@/features/landing/components/floating-gradients";

type AuthShellProps = {
  children: ReactNode;
};

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="relative flex min-h-screen items-center justify-center p-4">
      <FloatingGradients />
      <m.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] as const }}
        className="relative z-10 w-full max-w-md"
      >
        {children}
      </m.div>
    </div>
  );
}
