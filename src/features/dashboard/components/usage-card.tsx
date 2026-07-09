"use client";

import Link from "next/link";
import { m } from "framer-motion";
import { ArrowUpRight, Zap } from "lucide-react";

import { Button, Progress } from "@/components/ui";

import type { UsageInfo } from "../types";

type UsageCardProps = {
  usage: UsageInfo;
};

export function UsageCard({ usage }: UsageCardProps) {
  const usagePercent = Math.round(
    (usage.monthlyUsage / usage.monthlyLimit) * 100,
  );

  return (
    <m.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      aria-labelledby="usage-heading"
      className="glass-panel rounded-2xl p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
            <Zap className="h-5 w-5 text-primary" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="usage-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Usage
            </h2>
            <p className="text-sm text-muted-foreground">
              Current plan:{" "}
              <span className="font-medium text-foreground">
                {usage.currentPlan}
              </span>
            </p>
          </div>
        </div>
        <Button size="sm" variant="premium" className="shrink-0 gap-1" asChild>
          <Link href="/settings">
            Upgrade
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
          <p className="text-xs text-muted-foreground">Reports Remaining</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight">
            {usage.reportsRemaining}
            <span className="text-sm font-normal text-muted-foreground">
              {" "}
              / {usage.reportsLimit}
            </span>
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
          <p className="text-xs text-muted-foreground">Monthly Usage</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight">
            {usage.monthlyUsage}
            <span className="text-sm font-normal text-muted-foreground">
              {" "}
              / {usage.monthlyLimit}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex justify-between text-xs text-muted-foreground">
          <span>Monthly progress</span>
          <span>{usagePercent}%</span>
        </div>
        <Progress value={usagePercent} className="h-2" />
      </div>
    </m.section>
  );
}
