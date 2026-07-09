import type { WorkflowState } from "@/features/upload/types";
import {
  buildPreviewFromProcessing,
  type ReportPreviewData,
} from "@/services/data-processing/formatters/preview-formatter";
import { loadReportDraft } from "@/features/upload/utils/workflow-storage";

export type { PreviewMetric, ReportPreviewData } from "@/services/data-processing/formatters/preview-formatter";
export { buildPreviewFromProcessing, REPORT_TYPE_LABELS } from "@/services/data-processing/formatters/preview-formatter";

export function buildPreviewFromWorkflow(
  workflow: WorkflowState,
): ReportPreviewData | null {
  if (!workflow.processingResult) return null;

  const preview = buildPreviewFromProcessing(
    workflow,
    workflow.processingResult,
    workflow.aiReport,
  );

  const draft = loadReportDraft();
  if (draft) {
    preview.markdownReport = draft;
  }

  return preview;
}
