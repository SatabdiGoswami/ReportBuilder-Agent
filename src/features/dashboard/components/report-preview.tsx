"use client";

import { m } from "framer-motion";
import { ArrowRight, FileBarChart } from "lucide-react";

import { Button } from "@/components/ui";

import type { ReportPreviewData } from "../types";

type ReportPreviewProps = {
  preview: ReportPreviewData;
};

export function ReportPreview({ preview }: ReportPreviewProps) {
  return (
    <m.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      aria-labelledby="preview-heading"
      className="glass-panel overflow-hidden rounded-2xl"
    >
      <div className="border-b border-white/[0.06] bg-gradient-to-r from-primary/5 to-transparent px-5 py-4 sm:px-6">
        <div className="flex items-center gap-2">
          <FileBarChart className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 id="preview-heading" className="text-lg font-semibold tracking-tight">
            Report Preview
          </h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Latest generated report — Acme Corporation
        </p>
      </div>

      <div className="space-y-6 p-5 sm:p-6">
        <div>
          <h3 className="text-sm font-medium text-primary">Executive Summary</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {preview.executiveSummary}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-medium">Key Metrics</h3>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {preview.keyMetrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-center"
              >
                <p className="text-xs text-muted-foreground">{metric.label}</p>
                <p className="mt-1 text-lg font-semibold tracking-tight">
                  {metric.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium">Recommendations</h3>
          <ul className="mt-2 space-y-2">
            {preview.recommendations.map((item, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-muted-foreground"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <Button className="w-full gap-2 sm:w-auto" variant="outline">
          View Full Report
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </m.section>
  );
}
