"use client";

import { useRef } from "react";
import {
  m,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Activity,
  BarChart3,
  FileText,
  TrendingUp,
} from "lucide-react";

import { Badge } from "@/components/ui";
import { cn } from "@/utils";

import { GlassCard } from "./glass-card";

const chartBars = [40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 88];

export function AnimatedDashboard({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), {
    stiffness: 150,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), {
    stiffness: 150,
    damping: 20,
  });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  }

  function handleMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
  }

  return (
    <m.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformPerspective: 1200 }}
      className={cn("relative w-full", className)}
    >
      <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-primary/20 via-violet-500/10 to-blue-500/20 blur-2xl" />

      <GlassCard className="overflow-hidden">
        <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-green-500/80" />
          </div>
          <span className="ml-2 text-xs text-muted-foreground">
            Q4 Revenue Report — Live
          </span>
          <Badge variant="premium" className="ml-auto text-[10px]">
            AI Generated
          </Badge>
        </div>

        <div className="grid gap-4 p-4 lg:grid-cols-[180px_1fr]">
          <div className="hidden space-y-1 lg:block">
            {[
              { icon: BarChart3, label: "Overview", active: true },
              { icon: TrendingUp, label: "Trends", active: false },
              { icon: FileText, label: "Reports", active: false },
              { icon: Activity, label: "Agents", active: false },
            ].map((item) => (
              <div
                key={item.label}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-xs transition-colors",
                  item.active
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-white/[0.04]",
                )}
              >
                <item.icon className="h-3.5 w-3.5" />
                {item.label}
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Revenue", value: "$2.4M", change: "+12.5%" },
                { label: "Growth", value: "34%", change: "+8.2%" },
                { label: "Reports", value: "128", change: "+24%" },
              ].map((stat, i) => (
                <m.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
                >
                  <p className="text-[10px] text-muted-foreground">{stat.label}</p>
                  <p className="text-lg font-semibold tracking-tight">{stat.value}</p>
                  <p className="text-[10px] text-success">{stat.change}</p>
                </m.div>
              ))}
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-medium">Monthly Performance</span>
                <span className="text-[10px] text-muted-foreground">Last 12 months</span>
              </div>
              <div className="flex h-28 items-end gap-1">
                {chartBars.map((height, i) => (
                  <m.div
                    key={i}
                    className="flex-1 rounded-sm bg-gradient-to-t from-primary/40 to-primary"
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{
                      delay: 0.5 + i * 0.05,
                      duration: 0.6,
                      ease: "easeOut",
                    }}
                  />
                ))}
              </div>
            </div>

            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
              className="flex items-start gap-2 rounded-xl border border-primary/20 bg-primary/5 p-3"
            >
              <div className="mt-0.5 h-2 w-2 shrink-0 animate-pulse rounded-full bg-primary" />
              <p className="text-xs leading-relaxed text-muted-foreground">
                <span className="font-medium text-foreground">Analysis Agent:</span>{" "}
                Revenue grew 12.5% QoQ driven by enterprise upsells. Recommend
                highlighting APAC segment in board deck.
              </p>
            </m.div>
          </div>
        </div>
      </GlassCard>
    </m.div>
  );
}
