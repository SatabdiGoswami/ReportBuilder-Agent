"use client";

import type { ReactNode } from "react";
import { m } from "framer-motion";

type AuthPageTransitionProps = {
  children: ReactNode;
};

export function AuthPageTransition({ children }: AuthPageTransitionProps) {
  return (
    <m.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] as const }}
    >
      {children}
    </m.div>
  );
}
