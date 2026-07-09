"use client";

import Link from "next/link";
import { m } from "framer-motion";
import { ArrowRight, Play, Sparkles } from "lucide-react";

import { Badge, Button } from "@/components/ui";

import { landingContent } from "../config/content";
import { AnimatedDashboard } from "./animated-dashboard";

const { hero } = landingContent;

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function HeroSection() {
  return (
    <section className="relative overflow-hidden px-4 pb-16 pt-28 sm:pb-24 sm:pt-36 lg:pb-32 lg:pt-40">
      <div className="container mx-auto max-w-7xl">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <m.div
            variants={container}
            initial="hidden"
            animate="visible"
            className="max-w-xl lg:max-w-none"
          >
            <m.div variants={item}>
              <Badge variant="premium" className="mb-6 gap-1.5 px-3 py-1">
                <Sparkles className="h-3 w-3" />
                {hero.badge}
              </Badge>
            </m.div>

            <m.h1
              variants={item}
              className="text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl"
            >
              {hero.headline}{" "}
              <span className="text-gradient-primary">{hero.headlineAccent}</span>
            </m.h1>

            <m.p
              variants={item}
              className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg"
            >
              {hero.subheadline}
            </m.p>

            <m.div variants={item} className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" className="gap-2" asChild>
                <Link href="/dashboard">
                  {hero.primaryCta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="gap-2" asChild>
                <Link href="#how-it-works">
                  <Play className="h-4 w-4" />
                  {hero.secondaryCta}
                </Link>
              </Button>
            </m.div>

            <m.div
              variants={item}
              className="mt-12 grid grid-cols-3 gap-6 border-t border-white/[0.06] pt-8"
            >
              {hero.stats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                    {stat.label}
                  </p>
                </div>
              ))}
            </m.div>
          </m.div>

          <m.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative lg:pl-4"
          >
            <AnimatedDashboard />
          </m.div>
        </div>
      </div>
    </section>
  );
}
