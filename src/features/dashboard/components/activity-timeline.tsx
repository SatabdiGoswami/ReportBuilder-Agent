"use client";

import { m } from "framer-motion";
import {
  Download,
  FileUp,
  Sparkles,
  UserPlus,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/utils";

import type { ActivityItem, ActivityType } from "../types";

const activityConfig: Record<
  ActivityType,
  { icon: LucideIcon; color: string }
> = {
  csv_uploaded: {
    icon: FileUp,
    color: "bg-blue-500/15 text-blue-400 ring-blue-500/20",
  },
  report_generated: {
    icon: Sparkles,
    color: "bg-primary/15 text-primary ring-primary/20",
  },
  report_downloaded: {
    icon: Download,
    color: "bg-success/15 text-success ring-success/20",
  },
  account_created: {
    icon: UserPlus,
    color: "bg-violet-500/15 text-violet-400 ring-violet-500/20",
  },
};

function formatRelativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diff / 3_600_000);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(iso));
}

type ActivityTimelineProps = {
  activities: ActivityItem[];
};

export function ActivityTimeline({ activities }: ActivityTimelineProps) {
  return (
    <section aria-labelledby="activity-heading">
      <h2
        id="activity-heading"
        className="mb-4 text-lg font-semibold tracking-tight"
      >
        Recent Activity
      </h2>

      <div className="glass-panel rounded-2xl p-4 sm:p-6">
        <ol className="relative space-y-0">
          {activities.map((activity, index) => {
            const config = activityConfig[activity.type];
            const Icon = config.icon;
            const isLast = index === activities.length - 1;

            return (
              <m.li
                key={activity.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.08 }}
                className="relative flex gap-4 pb-6 last:pb-0"
              >
                {!isLast && (
                  <span
                    className="absolute left-5 top-10 h-full w-px bg-white/[0.06]"
                    aria-hidden="true"
                  />
                )}

                <m.div
                  whileHover={{ scale: 1.1 }}
                  className={cn(
                    "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1",
                    config.color,
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </m.div>

                <div className="min-w-0 flex-1 pt-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium">{activity.title}</p>
                    <time
                      dateTime={activity.timestamp}
                      className="shrink-0 text-xs text-muted-foreground"
                    >
                      {formatRelativeTime(activity.timestamp)}
                    </time>
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {activity.description}
                  </p>
                </div>
              </m.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
