"use client";

import type { ReactNode } from "react";
import { m } from "framer-motion";

import { cn } from "@/utils";

type SectionHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  children?: ReactNode;
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "center",
  className,
  children,
}: SectionHeaderProps) {
  return (
    <m.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      transition={{ staggerChildren: 0.1 }}
      className={cn(
        "mx-auto max-w-3xl",
        align === "center" && "text-center",
        className,
      )}
    >
      {eyebrow && (
        <m.p
          variants={fadeUp}
          transition={{ duration: 0.5 }}
          className="mb-3 text-sm font-medium uppercase tracking-widest text-primary"
        >
          {eyebrow}
        </m.p>
      )}
      <m.h2
        variants={fadeUp}
        transition={{ duration: 0.5, delay: 0.05 }}
        className="text-3xl font-semibold tracking-tight text-gradient-primary sm:text-4xl lg:text-5xl"
      >
        {title}
      </m.h2>
      {description && (
        <m.p
          variants={fadeUp}
          transition={{ duration: 0.5, delay: 0.1 }}
          className={cn(
            "mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg",
            align === "center" && "mx-auto max-w-2xl",
          )}
        >
          {description}
        </m.p>
      )}
      {children}
    </m.div>
  );
}

export function SectionContainer({
  id,
  children,
  className,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("relative px-4 py-20 sm:py-28 lg:py-32", className)}>
      <div className="container mx-auto max-w-7xl">{children}</div>
    </section>
  );
}
