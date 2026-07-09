import type { FileSummary, WorkflowState } from "../../types";

export function getMockFileSummary(file: File): FileSummary {
  const seed = file.name.length + file.size;
  const rows = 800 + (seed % 3200);
  const columns = 6 + (seed % 18);

  return {
    filename: file.name,
    rows,
    columns,
    extension: getExtension(file.name),
    uploadedAt: new Date().toISOString(),
    estimatedProcessingTime: rows > 2000 ? "3–4 minutes" : "2–3 minutes",
  };
}

export function getExtension(filename: string): string {
  const parts = filename.split(".");
  return parts.length > 1 ? `.${parts.pop()?.toLowerCase()}` : "";
}

export const mockWorkflowFallback: WorkflowState = {
  fileName: "sample_data.csv",
  fileSize: 245760,
  fileSummary: {
    filename: "sample_data.csv",
    rows: 2450,
    columns: 12,
    extension: ".csv",
    uploadedAt: new Date().toISOString(),
    estimatedProcessingTime: "2–3 minutes",
  },
  config: {
    reportType: "sales",
    tone: "professional",
    detailLevel: "detailed",
    currency: "USD",
    clientName: "Acme Corporation",
    businessName: "Acme Corp",
    reportPeriod: "Q1 2026",
    goalOfReport: "Quarterly performance review",
    notesForAi: "",
    targetAudience: "Executive leadership",
  },
};
