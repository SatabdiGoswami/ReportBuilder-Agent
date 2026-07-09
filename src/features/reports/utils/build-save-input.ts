import type { WorkflowState } from "@/features/upload/types";
import type { AIReportOutput } from "@/services/ai/types";
import type { ReportPreviewData } from "@/services/data-processing/formatters/preview-formatter";
import type { SaveReportInput } from "@/repositories/report.repository";

export function buildSaveReportInput(
  workflow: WorkflowState,
  preview: ReportPreviewData,
  aiReport?: AIReportOutput,
  options?: { clientId?: string; uploadedFileId?: string; templateSlug?: string },
): SaveReportInput {
  const { config, processingResult } = workflow;
  if (!processingResult) {
    throw new Error("Processing result is required to save a report");
  }

  return {
    clientId: options?.clientId ?? null,
    uploadedFileId: options?.uploadedFileId ?? null,
    templateSlug: options?.templateSlug ?? config.reportType,
    title: preview.title,
    reportType: processingResult.reportType,
    tone: config.tone,
    detailLevel: config.detailLevel,
    status: "completed",
    reportPeriod: config.reportPeriod,
    goal: config.goalOfReport,
    clientName: config.clientName,
    businessName: config.businessName,
    executiveSummary: preview.executiveSummary,
    markdownContent: preview.markdownReport,
    jsonPayload: {
      processingResult,
      aiReport: aiReport ?? workflow.aiReport ?? null,
      config,
      fileSummary: workflow.fileSummary,
    },
    insights: preview.insights,
    recommendations: preview.recommendations,
    highlights: preview.highlights,
    issues: preview.issues,
    nextSteps: preview.nextSteps,
    warnings: preview.warnings,
    confidenceScore: preview.confidenceScore,
    detectedReportType: preview.detectedReportType,
    processingSummary: processingResult.processingSummary as unknown as Record<string, unknown>,
    metrics: preview.metrics.map((m, i) => ({
      key: `metric_${i}`,
      label: m.label,
      value: m.value,
      formattedValue: m.value,
    })),
  };
}
