"use client";

import type { ComponentType } from "react";
import { m } from "framer-motion";
import {
  AlertTriangle,
  FileBarChart,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

import { Alert, AlertDescription, Badge, Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui";

import type { ReportPreviewData } from "../data/mock/preview";
import { MarkdownView } from "./markdown-view";

type ReportPreviewCardProps = {
  data: ReportPreviewData;
  confidenceLabel: string;
  isEditing?: boolean;
  editedMarkdown?: string;
  onMarkdownChange?: (value: string) => void;
};

function SectionList({
  items,
  icon: Icon,
  title,
  id,
}: {
  items: string[];
  icon: ComponentType<{ className?: string }>;
  title: string;
  id: string;
}) {
  if (items.length === 0) return null;

  return (
    <section aria-labelledby={id}>
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
        <h3 id={id} className="text-sm font-medium">
          {title}
        </h3>
      </div>
      <ul className="mt-3 space-y-2">
        {items.map((item, i) => (
          <li
            key={i}
            className="flex items-start gap-2 text-sm text-muted-foreground"
          >
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ReportPreviewCard({
  data,
  confidenceLabel,
  isEditing,
  editedMarkdown,
  onMarkdownChange,
}: ReportPreviewCardProps) {
  const markdown = editedMarkdown ?? data.markdownReport;

  return (
    <m.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel overflow-hidden rounded-2xl"
    >
      <div className="border-b border-white/[0.06] bg-gradient-to-r from-primary/5 to-transparent px-6 py-5 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 ring-1 ring-primary/20">
              <FileBarChart className="h-5 w-5 text-primary" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">{data.title}</h2>
              <p className="text-sm text-muted-foreground">
                {data.clientName} · {data.reportPeriod}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="border-primary/30 text-primary">
              {data.detectedReportType}
            </Badge>
            <Badge variant="secondary">{confidenceLabel} match</Badge>
            {data.aiGenerated && (
              <Badge variant="success">
                {data.cached ? "Cached AI Report" : "AI Generated"}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {data.warnings.length > 0 && (
        <div className="border-b border-white/[0.06] px-6 py-4 sm:px-8">
          <Alert variant="warning" className="border-amber-500/20 bg-amber-500/5">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <ul className="list-inside list-disc space-y-1 text-sm">
                {data.warnings.map((warning, i) => (
                  <li key={i}>{warning}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        </div>
      )}

      <div className="p-6 sm:p-8">
        <Tabs defaultValue="rich" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="rich">Rich Preview</TabsTrigger>
            <TabsTrigger value="markdown">Markdown View</TabsTrigger>
          </TabsList>

          <TabsContent value="rich" className="space-y-8">
            <section aria-labelledby="summary-heading">
              <h3 id="summary-heading" className="text-sm font-medium text-primary">
                Executive Summary
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {data.executiveSummary}
              </p>
            </section>

            <section aria-labelledby="metrics-heading">
              <h3 id="metrics-heading" className="text-sm font-medium">
                Key Metrics
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {data.metrics.map((metric, i) => (
                  <m.div
                    key={metric.label}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center"
                  >
                    <p className="text-xs text-muted-foreground">{metric.label}</p>
                    <p className="mt-1 text-xl font-semibold tracking-tight">
                      {metric.value}
                    </p>
                  </m.div>
                ))}
              </div>
            </section>

            <SectionList
              id="highlights-heading"
              title="Performance Highlights"
              icon={TrendingUp}
              items={data.highlights}
            />

            <SectionList
              id="issues-heading"
              title="Areas Needing Attention"
              icon={TrendingDown}
              items={data.issues}
            />

            <SectionList
              id="insights-heading"
              title="Data Insights"
              icon={Sparkles}
              items={data.insights}
            />

            <SectionList
              id="recommendations-heading"
              title="Recommendations"
              icon={Sparkles}
              items={data.recommendations}
            />

            <SectionList
              id="next-steps-heading"
              title="Next Steps"
              icon={TrendingUp}
              items={data.nextSteps}
            />
          </TabsContent>

          <TabsContent value="markdown">
            {isEditing ? (
              <textarea
                value={markdown}
                onChange={(e) => onMarkdownChange?.(e.target.value)}
                className="min-h-[480px] w-full rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 font-mono text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                aria-label="Edit report markdown"
              />
            ) : (
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-6">
                <MarkdownView content={markdown} />
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </m.div>
  );
}
