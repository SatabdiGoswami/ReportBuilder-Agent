import type { WorkflowState } from "@/features/upload/types";
import type { AIReportOutput } from "@/services/ai/types";
import type { ProcessingResult } from "../types";

export type PreviewMetric = {
  label: string;
  value: string;
  change?: string;
};

export type ReportPreviewData = {
  title: string;
  clientName: string;
  reportPeriod: string;
  generatedAt: string;
  executiveSummary: string;
  metrics: PreviewMetric[];
  insights: string[];
  highlights: string[];
  issues: string[];
  recommendations: string[];
  nextSteps: string[];
  warnings: string[];
  detectedReportType: string;
  confidenceScore: number;
  markdownReport: string;
  aiGenerated: boolean;
  cached: boolean;
  workflow: WorkflowState;
  processingResult: ProcessingResult;
};

const REPORT_TYPE_LABELS: Record<string, string> = {
  marketing: "Marketing Campaign Report",
  sales: "Sales Report",
  ecommerce: "E-commerce Report",
  social: "Social Media Report",
  generic: "Generic Report",
};

function buildFallbackSummary(
  workflow: WorkflowState,
  result: ProcessingResult,
): string {
  const typeLabel = REPORT_TYPE_LABELS[result.reportType] ?? "Performance Report";
  const rowCount = workflow.fileSummary.rows.toLocaleString();
  const confidence = Math.round(result.detectedSchema.confidence * 100);

  return `This ${workflow.config.tone} ${typeLabel.toLowerCase()} for ${workflow.config.clientName} covers ${workflow.config.reportPeriod}. Analysis of ${rowCount} data points detected a ${result.reportType} dataset with ${confidence}% confidence.`;
}

function buildFallbackRecommendations(result: ProcessingResult): string[] {
  return result.insights.slice(0, 5).map((insight) => {
    if (insight.type === "best_performer") return `Scale what works: ${insight.message}`;
    if (insight.type === "worst_performer" || insight.type === "budget_inefficiency") {
      return `Review and optimize: ${insight.message}`;
    }
    return `Action item: ${insight.message}`;
  });
}

function buildFallbackMarkdown(
  workflow: WorkflowState,
  result: ProcessingResult,
  sections: {
    executiveSummary: string;
    highlights: string[];
    issues: string[];
    recommendations: string[];
    nextSteps: string[];
  },
): string {
  const metricsTable = [
    "| Metric | Value |",
    "| --- | --- |",
    ...result.metrics.metrics.slice(0, 8).map((m) => `| ${m.label} | ${m.formattedValue} |`),
  ].join("\n");

  const typeLabel = REPORT_TYPE_LABELS[result.reportType] ?? "Report";

  return `# ${workflow.config.clientName}
## ${typeLabel} — ${workflow.config.reportPeriod}

## Executive Summary
${sections.executiveSummary}

## Key Metrics
${metricsTable}

## Performance Highlights
${sections.highlights.map((h) => `- ${h}`).join("\n")}

## Areas Needing Attention
${sections.issues.map((i) => `- ${i}`).join("\n")}

## Recommendations
${sections.recommendations.map((r) => `- ${r}`).join("\n")}

## Next Steps
${sections.nextSteps.map((s, i) => `${i + 1}. ${s}`).join("\n")}`;
}

export function buildPreviewFromProcessing(
  workflow: WorkflowState,
  result: ProcessingResult,
  aiReport?: AIReportOutput,
): ReportPreviewData {
  const typeLabel = REPORT_TYPE_LABELS[result.reportType] ?? "Report";

  const metrics: PreviewMetric[] = result.metrics.metrics.slice(0, 8).map((m) => ({
    label: m.label,
    value: m.formattedValue,
  }));

  const fallbackHighlights = result.topPerformers
    .slice(0, 4)
    .map((p) => `${p.name}: ${p.formattedValue} (${p.metric})`);

  const fallbackIssues = [
    ...result.warnings,
    ...result.bottomPerformers
      .slice(0, 3)
      .map((p) => `${p.name} underperforms: ${p.formattedValue}`),
  ];

  const fallbackNextSteps = [
    "Review top-performing segments and scale successful strategies",
    "Address underperforming areas identified in the analysis",
    `Align initiatives with goal: ${workflow.config.goalOfReport}`,
  ];

  const executiveSummary =
    aiReport?.executiveSummary ?? buildFallbackSummary(workflow, result);
  const highlights = aiReport?.highlights ?? fallbackHighlights;
  const issues = aiReport?.issues ?? fallbackIssues;
  const recommendations =
    aiReport?.recommendations ?? buildFallbackRecommendations(result);
  const nextSteps = aiReport?.nextSteps ?? fallbackNextSteps;

  const markdownReport =
    aiReport?.markdownReport ??
    buildFallbackMarkdown(workflow, result, {
      executiveSummary,
      highlights,
      issues,
      recommendations,
      nextSteps,
    });

  return {
    title: typeLabel,
    clientName: workflow.config.clientName,
    reportPeriod: workflow.config.reportPeriod,
    generatedAt: aiReport?.generatedAt ?? result.generatedAt,
    executiveSummary,
    metrics,
    insights: result.insights.map((i) => i.message),
    highlights,
    issues,
    recommendations,
    nextSteps,
    warnings: result.warnings,
    detectedReportType: typeLabel,
    confidenceScore: result.detectedSchema.confidence,
    markdownReport,
    aiGenerated: Boolean(aiReport),
    cached: aiReport?.cached ?? false,
    workflow,
    processingResult: result,
  };
}

export { REPORT_TYPE_LABELS };
