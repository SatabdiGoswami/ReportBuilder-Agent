"use client";

import { m } from "framer-motion";
import { AlertTriangle, Clock, Database } from "lucide-react";

import { landingContent } from "../config/content";
import { GlassCard } from "./glass-card";
import { SectionContainer, SectionHeader } from "./section-header";

const { problem } = landingContent;

const icons = [Database, Clock, AlertTriangle];

export function ProblemSection() {
  return (
    <SectionContainer>
      <SectionHeader
        eyebrow={problem.eyebrow}
        title={problem.title}
        description={problem.description}
      />

      <div className="mt-16 grid gap-6 md:grid-cols-3">
        {problem.pains.map((pain, i) => {
          const Icon = icons[i] ?? Database;
          return (
            <m.div
              key={pain.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <GlassCard hover className="h-full p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10 ring-1 ring-destructive/20">
                  <Icon className="h-5 w-5 text-destructive" />
                </div>
                <h3 className="text-lg font-semibold tracking-tight">{pain.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {pain.description}
                </p>
              </GlassCard>
            </m.div>
          );
        })}
      </div>
    </SectionContainer>
  );
}
