"use client";

import { m } from "framer-motion";
import { Clock, Columns, FileText, Rows, Timer } from "lucide-react";

import { Skeleton } from "@/components/ui";

import type { FileSummary } from "../types";

type FileSummaryCardProps = {
  summary: FileSummary | null;
  isLoading?: boolean;
};

function formatUploadTime(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function FileSummaryCard({ summary, isLoading }: FileSummaryCardProps) {
  if (isLoading) {
    return <Skeleton className="h-48 rounded-2xl" />;
  }

  if (!summary) {
    return (
      <div className="glass-panel flex h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.08] p-6 text-center">
        <FileText className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
        <p className="mt-3 text-sm text-muted-foreground">
          Upload a file to see summary details
        </p>
      </div>
    );
  }

  const items = [
    { icon: FileText, label: "Filename", value: summary.filename },
    { icon: Rows, label: "Rows", value: summary.rows.toLocaleString() },
    { icon: Columns, label: "Columns", value: String(summary.columns) },
    { icon: FileText, label: "Extension", value: summary.extension },
    { icon: Clock, label: "Upload Time", value: formatUploadTime(summary.uploadedAt) },
    { icon: Timer, label: "Est. Processing", value: summary.estimatedProcessingTime },
  ];

  return (
    <m.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel rounded-2xl p-6"
      aria-labelledby="file-summary-heading"
    >
      <h2 id="file-summary-heading" className="text-lg font-semibold tracking-tight">
        File Summary
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">Live preview of uploaded data</p>

      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
        {items.map((item, i) => (
          <m.div
            key={item.label}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
          >
            <item.icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">{item.label}</dt>
              <dd className="truncate text-sm font-medium">{item.value}</dd>
            </div>
          </m.div>
        ))}
      </dl>
    </m.div>
  );
}
