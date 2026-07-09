"use client";

import { m } from "framer-motion";
import {
  BarChart3,
  Shield,
  Sparkles,
  Upload,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { landingContent } from "../config/content";
import { GlassCard } from "./glass-card";
import { SectionContainer, SectionHeader } from "./section-header";

const { features } = landingContent;

const iconMap: Record<string, LucideIcon> = {
  upload: Upload,
  sparkles: Sparkles,
  chart: BarChart3,
  shield: Shield,
  users: Users,
  zap: Zap,
};

export function FeaturesSection() {
  return (
    <SectionContainer id="features" className="bg-white/[0.01]">
      <SectionHeader
        eyebrow={features.eyebrow}
        title={features.title}
        description={features.description}
      />

      <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.items.map((feature, i) => {
          const Icon = iconMap[feature.icon] ?? Sparkles;
          return (
            <m.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
            >
              <GlassCard hover className="group h-full p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20 transition-colors group-hover:bg-primary/20">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-base font-semibold tracking-tight">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </GlassCard>
            </m.div>
          );
        })}
      </div>
    </SectionContainer>
  );
}
