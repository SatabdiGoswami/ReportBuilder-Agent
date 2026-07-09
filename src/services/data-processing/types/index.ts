export type ReportType =
  | "marketing"
  | "sales"
  | "ecommerce"
  | "social"
  | "generic";

export type CellValue = string | number | null;

export type DataRow = Record<string, CellValue>;

export type CleanDataset = {
  rows: DataRow[];
  columns: string[];
  rowCount: number;
  columnCount: number;
};

export type ParsedFile = {
  fileName: string;
  fileSize: number;
  extension: string;
  sheetName?: string;
  dataset: CleanDataset;
  parseWarnings: string[];
};

export type DetectedSchema = {
  reportType: ReportType;
  confidence: number;
  detectedColumns: Record<string, string>;
  missingRequiredColumns: string[];
  warnings: string[];
};

export type MetricEntry = {
  key: string;
  label: string;
  value: number | string;
  formattedValue: string;
  unit?: string;
};

export type MetricResult = {
  reportType: ReportType;
  metrics: MetricEntry[];
  topPerformers: Performer[];
  bottomPerformers: Performer[];
};

export type Performer = {
  name: string;
  metric: string;
  value: number;
  formattedValue: string;
};

export type InsightType =
  | "best_performer"
  | "worst_performer"
  | "high_spend"
  | "low_conversion"
  | "growth"
  | "decline"
  | "budget_inefficiency"
  | "risk"
  | "benchmark"
  | "general";

export type InsightSeverity = "info" | "warning" | "critical";

export type Insight = {
  type: InsightType;
  message: string;
  severity: InsightSeverity;
};

export type ProcessingSummary = {
  originalRowCount: number;
  cleanedRowCount: number;
  removedEmptyRows: number;
  removedDuplicateRows: number;
  columnsDetected: number;
  numericColumns: number;
  processingTimeMs: number;
};

export type ProcessingResult = {
  reportType: ReportType;
  userReportType: string;
  detectedSchema: DetectedSchema;
  metrics: MetricResult;
  insights: Insight[];
  warnings: string[];
  topPerformers: Performer[];
  bottomPerformers: Performer[];
  processingSummary: ProcessingSummary;
  generatedAt: string;
};

export type ParseErrorCode =
  | "unsupported"
  | "empty"
  | "oversized"
  | "malformed"
  | "no_data"
  | "no_headers"
  | "no_numeric"
  | "read_failed"
  | "unknown";

export type ParseError = {
  code: ParseErrorCode;
  message: string;
};

export type PipelineStepId =
  | "validate"
  | "parse"
  | "clean"
  | "detect"
  | "metrics"
  | "insights"
  | "generate";

export type PipelineProgress = {
  stepId: PipelineStepId;
  progress: number;
  message: string;
};
