"use client";

import Link from "next/link";
import { m } from "framer-motion";
import {
  Database,
  LayoutTemplate,
  Sparkles,
  Upload,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/utils";

import type { QuickAction } from "../types";

const iconMap: Record<string, LucideIcon> = {
  upload: Upload,
  sparkles: Sparkles,
  database: Database,
  layout: LayoutTemplate,
};

type QuickActionCardProps = {
  action: QuickAction;
  index: number;
};

export function QuickActionCard({ action, index }: QuickActionCardProps) {
  const Icon = iconMap[action.icon] ?? Sparkles;

  return (
    <m.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
      whileHover={{ y: -3 }}
    >
      <Link
        href={action.href}
        className={cn(
          "group flex flex-col gap-3 rounded-2xl border border-white/[0.08]",
          "bg-white/[0.02] p-5 transition-all duration-300",
          "hover:border-primary/20 hover:bg-primary/5 hover:shadow-glow-sm",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        )}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20 transition-all group-hover:bg-primary/20 group-hover:ring-primary/30">
          <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-medium tracking-tight">{action.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {action.description}
          </p>
        </div>
      </Link>
    </m.div>
  );
}

type QuickActionsGridProps = {
  actions: QuickAction[];
};

export function QuickActionsGrid({ actions }: QuickActionsGridProps) {
  return (
    <section aria-labelledby="quick-actions-heading">
      <h2
        id="quick-actions-heading"
        className="mb-4 text-lg font-semibold tracking-tight"
      >
        Quick Actions
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {actions.map((action, index) => (
          <QuickActionCard key={action.id} action={action} index={index} />
        ))}
      </div>
    </section>
  );
}
