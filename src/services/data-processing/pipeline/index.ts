import { detectSchema } from "../schema-detector";
import { calculateMetrics } from "../metric-engine";
import { generateInsights } from "../insight-engine";
import { countNumericColumns } from "../utils/clean-data";
import type {
  CleanDataset,
  DataRow,
  ParsedFile,
  PipelineProgress,
  ProcessingResult,
  ReportType,
} from "../types";

export type PipelineInput = {
  parsedFile: ParsedFile;
  userReportType?: string;
  currency?: string;
  onProgress?: (progress: PipelineProgress) => void;
};

function emit(
  onProgress: PipelineInput["onProgress"],
  stepId: PipelineProgress["stepId"],
  progress: number,
  message: string,
) {
  onProgress?.({ stepId, progress, message });
}

function resolveReportType(
  detected: ReportType,
  userReportType?: string,
): ReportType {
  if (userReportType && userReportType !== "generic") {
    return userReportType as ReportType;
  }
  return detected;
}

export function runDataPipeline(input: PipelineInput): ProcessingResult {
  const startTime = performance.now();
  const { parsedFile, userReportType, currency = "USD", onProgress } = input;
  const { dataset } = parsedFile;

  emit(onProgress, "validate", 10, "Validating file structure...");
  emit(onProgress, "parse", 25, "File parsed successfully.");
  emit(onProgress, "clean", 40, `Cleaned ${dataset.rowCount} rows.`);

  emit(onProgress, "detect", 55, "Detecting report schema...");
  const detectedSchema = detectSchema(dataset.columns, userReportType);

  const reportType = resolveReportType(
    detectedSchema.reportType,
    userReportType,
  );

  emit(onProgress, "metrics", 70, "Calculating metrics...");
  const metrics = calculateMetrics(
    reportType,
    dataset.rows,
    detectedSchema,
    currency,
  );

  emit(onProgress, "insights", 85, "Generating insights...");
  const insights = generateInsights(
    reportType,
    dataset.rows,
    detectedSchema,
    metrics,
  );

  emit(onProgress, "generate", 95, "Building structured output...");

  const processingTimeMs = Math.round(performance.now() - startTime);
  const numericColumns = countNumericColumns(dataset.rows, dataset.columns);

  const warnings = [
    ...parsedFile.parseWarnings,
    ...detectedSchema.warnings,
  ];

  const result: ProcessingResult = {
    reportType,
    userReportType: userReportType ?? reportType,
    detectedSchema,
    metrics,
    insights,
    warnings,
    topPerformers: metrics.topPerformers,
    bottomPerformers: metrics.bottomPerformers,
    processingSummary: {
      originalRowCount: dataset.rowCount,
      cleanedRowCount: dataset.rowCount,
      removedEmptyRows: 0,
      removedDuplicateRows: 0,
      columnsDetected: dataset.columnCount,
      numericColumns,
      processingTimeMs,
    },
    generatedAt: new Date().toISOString(),
  };

  emit(onProgress, "generate", 100, "Processing complete.");

  return result;
}

export function runDataPipelineFromDataset(
  dataset: CleanDataset,
  fileName: string,
  fileSize: number,
  extension: string,
  options?: Omit<PipelineInput, "parsedFile">,
): ProcessingResult {
  const parsedFile: ParsedFile = {
    fileName,
    fileSize,
    extension,
    dataset,
    parseWarnings: [],
  };

  return runDataPipeline({ parsedFile, ...options });
}

export function serializeDataset(dataset: CleanDataset): DataRow[] {
  return dataset.rows;
}

export function deserializeDataset(rows: DataRow[], columns?: string[]): CleanDataset {
  const cols =
    columns ??
    (rows.length > 0 ? Object.keys(rows[0]) : []);

  return {
    rows,
    columns: cols,
    rowCount: rows.length,
    columnCount: cols.length,
  };
}
