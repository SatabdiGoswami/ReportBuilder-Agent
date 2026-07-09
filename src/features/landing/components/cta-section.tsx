"use client";

import Link from "next/link";
import { m } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui";

import { landingContent } from "../config/content";
import { GlassCard } from "./glass-card";

const { cta } = landingContent;

export function CtaSection() {
  return (
    <section className="relative px-4 py-20 sm:py-28">
      <div className="container mx-auto max-w-4xl">
        <m.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <GlassCard className="relative overflow-hidden px-6 py-12 text-center sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-violet-500/10" />

            <div className="relative z-10">
              <h2 className="text-3xl font-semibold tracking-tight text-gradient-primary sm:text-4xl lg:text-5xl">
                {cta.title}
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-base text-muted-foreground sm:text-lg">
                {cta.description}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Button size="lg" className="gap-2" asChild>
                  <Link href="/dashboard">
                    {cta.primaryCta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="#">{cta.secondaryCta}</Link>
                </Button>
              </div>
            </div>
          </GlassCard>
        </m.div>
      </div>
    </section>
  );
}
