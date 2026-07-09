"use client";

import { m } from "framer-motion";
import { Bot } from "lucide-react";

import { Badge } from "@/components/ui";
import { cn } from "@/utils";

import { landingContent } from "../config/content";
import { GlassCard } from "./glass-card";
import { SectionContainer, SectionHeader } from "./section-header";

const { aiAgents } = landingContent;

export function AiAgentsSection() {
  return (
    <SectionContainer id="ai-agents" className="bg-white/[0.01]">
      <SectionHeader
        eyebrow={aiAgents.eyebrow}
        title={aiAgents.title}
        description={aiAgents.description}
      />

      <div className="mt-16 grid gap-4 sm:grid-cols-2">
        {aiAgents.agents.map((agent, i) => (
          <m.div
            key={agent.name}
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
          >
            <GlassCard
              hover
              className={cn(
                "relative overflow-hidden p-6",
                "bg-gradient-to-br",
                agent.color,
              )}
            >
              <div className="relative z-10">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.08] ring-1 ring-white/[0.1]">
                    <Bot className="h-5 w-5 text-primary" />
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    {agent.role}
                  </Badge>
                </div>
                <h3 className="text-lg font-semibold tracking-tight">
                  {agent.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {agent.description}
                </p>
              </div>
            </GlassCard>
          </m.div>
        ))}
      </div>
    </SectionContainer>
  );
}
