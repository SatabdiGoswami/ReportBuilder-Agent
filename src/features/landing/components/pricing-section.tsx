"use client";

import Link from "next/link";
import { m } from "framer-motion";
import { Check } from "lucide-react";

import { Button } from "@/components/ui";
import { cn } from "@/utils";

import { landingContent } from "../config/content";
import { GlassCard } from "./glass-card";
import { SectionContainer, SectionHeader } from "./section-header";

const { pricing } = landingContent;

export function PricingSection() {
  return (
    <SectionContainer id="pricing">
      <SectionHeader
        eyebrow={pricing.eyebrow}
        title={pricing.title}
        description={pricing.description}
      />

      <div className="mt-16 grid gap-6 lg:grid-cols-3">
        {pricing.tiers.map((tier, i) => (
          <m.div
            key={tier.name}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className={cn(tier.highlighted && "lg:-mt-4 lg:mb-4")}
          >
            <GlassCard
              className={cn(
                "relative flex h-full flex-col p-6 sm:p-8",
                tier.highlighted &&
                  "border-primary/30 shadow-glow ring-1 ring-primary/20",
              )}
            >
              {tier.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
                  Most popular
                </div>
              )}

              <div>
                <h3 className="text-lg font-semibold">{tier.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {tier.description}
                </p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-semibold tracking-tight">
                    {tier.price}
                  </span>
                  {tier.period && (
                    <span className="text-sm text-muted-foreground">
                      {tier.period}
                    </span>
                  )}
                </div>
              </div>

              <ul className="mt-8 flex-1 space-y-3">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span className="text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                className="mt-8 w-full"
                variant={tier.highlighted ? "default" : "outline"}
                asChild
              >
                <Link href="/dashboard">{tier.cta}</Link>
              </Button>
            </GlassCard>
          </m.div>
        ))}
      </div>
    </SectionContainer>
  );
}
