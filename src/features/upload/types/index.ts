import type { CleanDataset, ProcessingResult } from "@/services/data-processing/types";
import type { AIReportOutput } from "@/services/ai/types";

export type ReportConfig = {
  reportType: string;
  tone: string;
  detailLevel: string;
  currency: string;
  clientName: string;
  businessName: string;
  reportPeriod: string;
  goalOfReport: string;
  notesForAi?: string;
  targetAudience: string;
};

export type FileSummary = {
  filename: string;
  rows: number;
  columns: number;
  extension: string;
  uploadedAt: string;
  estimatedProcessingTime: string;
};

export type WorkflowState = {
  fileName: string;
  fileSize: number;
  fileSummary: FileSummary;
  config: ReportConfig;
  cleanDataset?: CleanDataset;
  processingResult?: ProcessingResult;
  aiReport?: AIReportOutput;
  uploadedFileId?: string;
  templateSlug?: string;
  savedReportId?: string;
};

export type FileValidationError = {
  code:
    | "unsupported"
    | "empty"
    | "oversized"
    | "malformed"
    | "no_data"
    | "no_headers"
    | "no_numeric"
    | "read_failed"
    | "unknown";
  message: string;
};

export type UploadFileState = {
  file: File | null;
  summary: FileSummary | null;
  error: FileValidationError | null;
  uploadProgress: number;
  isUploading: boolean;
};
