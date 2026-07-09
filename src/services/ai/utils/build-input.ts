import type { WorkflowState } from "@/features/upload/types";
import type { ProcessingResult } from "@/services/data-processing/types";
import { REPORT_TYPE_LABELS } from "@/services/data-processing/formatters/preview-formatter";

import type { AIReportInput } from "../types";
import { sanitizeInput } from "./sanitize";

export function buildAIReportInput(
  workflow: WorkflowState,
  processingResult: ProcessingResult,
): AIReportInput {
  const { config } = workflow;
  const { metrics, insights, warnings, topPerformers, bottomPerformers } =
    processingResult;

  const input: AIReportInput = {
    reportType:
      REPORT_TYPE_LABELS[processingResult.reportType] ?? processingResult.reportType,
    clientName: config.clientName,
    businessName: config.businessName,
    reportPeriod: config.reportPeriod,
    goal: config.goalOfReport,
    tone: config.tone,
    detailLevel: config.detailLevel,
    targetAudience: config.targetAudience,
    currency: config.currency,
    notesForAi: config.notesForAi,
    metrics: metrics.metrics.map((m) => ({
      key: m.key,
      label: m.label,
      value: m.formattedValue,
    })),
    insights: insights.map((i) => i.message),
    warnings,
    topPerformers: topPerformers.map((p) => ({
      name: p.name,
      metric: p.metric,
      value: p.formattedValue,
    })),
    bottomPerformers: bottomPerformers.map((p) => ({
      name: p.name,
      metric: p.metric,
      value: p.formattedValue,
    })),
  };

  return sanitizeInput(input);
}
