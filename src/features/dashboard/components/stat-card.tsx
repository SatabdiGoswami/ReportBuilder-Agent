"use client";

import { m } from "framer-motion";
import {
  Calendar,
  Clock,
  FileText,
  TrendingDown,
  TrendingUp,
  Users,
  type LucideIcon,
} from "lucide-react";

import { Skeleton } from "@/components/ui";
import { cn } from "@/utils";

import { useCountUp } from "../hooks/use-count-up";
import type { KpiMetric } from "../types";

const iconMap: Record<string, LucideIcon> = {
  "file-text": FileText,
  calendar: Calendar,
  users: Users,
  clock: Clock,
};

type StatCardProps = {
  metric: KpiMetric;
  index: number;
  isLoading?: boolean;
};

export function StatCard({ metric, index, isLoading }: StatCardProps) {
  const Icon = iconMap[metric.icon] ?? FileText;
  const animatedValue = useCountUp(metric.value, 1200, !isLoading);

  if (isLoading) {
    return <Skeleton className="h-[140px] rounded-2xl" />;
  }

  const TrendIcon =
    metric.trend.direction === "down" ? TrendingDown : TrendingUp;

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="group glass-panel rounded-2xl p-5 transition-shadow duration-300 hover:shadow-glow-sm"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20 transition-colors group-hover:bg-primary/20">
          <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
        </div>
        <div
          className={cn(
            "flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
            metric.trend.direction === "up" && "bg-success/10 text-success",
            metric.trend.direction === "down" && "bg-destructive/10 text-destructive",
            metric.trend.direction === "neutral" && "bg-muted text-muted-foreground",
          )}
        >
          <TrendIcon className="h-3 w-3" aria-hidden="true" />
          {metric.trend.value}
        </div>
      </div>

      <div className="mt-4">
        <p className="text-sm text-muted-foreground">{metric.label}</p>
        <p className="mt-1 text-3xl font-semibold tracking-tight">
          {metric.prefix}
          {animatedValue.toLocaleString()}
          {metric.suffix}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{metric.description}</p>
      </div>
    </m.div>
  );
}

type StatCardGridProps = {
  metrics: KpiMetric[];
  isLoading?: boolean;
};

export function StatCardGrid({ metrics, isLoading }: StatCardGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {isLoading
        ? Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[140px] rounded-2xl" />
          ))
        : metrics.map((metric, index) => (
            <StatCard
              key={metric.id}
              metric={metric}
              index={index}
              isLoading={isLoading}
            />
          ))}
    </div>
  );
}
