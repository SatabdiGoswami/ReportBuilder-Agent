"use client";

import { m } from "framer-motion";

import { landingContent } from "../config/content";
import { GlassCard } from "./glass-card";
import { SectionContainer, SectionHeader } from "./section-header";

const { howItWorks } = landingContent;

export function HowItWorksSection() {
  return (
    <SectionContainer id="how-it-works">
      <SectionHeader
        eyebrow={howItWorks.eyebrow}
        title={howItWorks.title}
        description={howItWorks.description}
      />

      <div className="relative mt-16">
        <div className="absolute left-8 top-0 hidden h-full w-px bg-gradient-to-b from-primary/50 via-primary/20 to-transparent md:block" />

        <div className="space-y-6">
          {howItWorks.steps.map((step, i) => (
            <m.div
              key={step.step}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative md:pl-20"
            >
              <div className="absolute left-4 top-8 hidden h-3 w-3 -translate-x-1/2 rounded-full bg-primary ring-4 ring-primary/20 md:block" />

              <GlassCard className="p-6 sm:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-8">
                  <span className="shrink-0 font-mono text-3xl font-bold text-primary/40">
                    {step.step}
                  </span>
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight">
                      {step.title}
                    </h3>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {step.description}
                    </p>
                  </div>
                </div>
              </GlassCard>
            </m.div>
          ))}
        </div>
      </div>
    </SectionContainer>
  );
}
