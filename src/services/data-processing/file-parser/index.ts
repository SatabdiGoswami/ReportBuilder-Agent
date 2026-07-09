import { parseCsv } from "@/lib/parsers/csv";
import { parseExcelFile } from "@/lib/parsers/excel";

import type { ParseError, ParsedFile } from "../types";
import { cleanData, countNumericColumns } from "../utils/clean-data";
import {
  getFileExtension,
  validateFileMeta,
} from "../validators/file-validator";

function estimateProcessingTime(rowCount: number): string {
  if (rowCount > 5000) return "4–5 minutes";
  if (rowCount > 2000) return "3–4 minutes";
  if (rowCount > 500) return "2–3 minutes";
  return "1–2 minutes";
}

function buildFileSummary(
  fileName: string,
  rowCount: number,
  columnCount: number,
) {
  return {
    filename: fileName,
    rows: rowCount,
    columns: columnCount,
    extension: getFileExtension(fileName),
    uploadedAt: new Date().toISOString(),
    estimatedProcessingTime: estimateProcessingTime(rowCount),
  };
}

async function parseCsvFile(file: File): Promise<{
  rows: Record<string, unknown>[];
  warnings: string[];
}> {
  const result = await parseCsv(file, { dynamicTyping: false });

  const warnings: string[] = [];
  const criticalErrors = result.errors.filter((e) => e.type === "Quotes");

  if (result.errors.length > 0) {
    const fatal = result.errors.filter(
      (e) => e.type === "FieldMismatch" || e.type === "Delimiter",
    );
    if (fatal.length > 0) {
      throw {
        code: "malformed" as const,
        message:
          "The CSV file appears to be malformed. Check delimiters and quoting.",
      } satisfies ParseError;
    }
    warnings.push(
      `${result.errors.length} parsing warning(s) detected. Some rows may have been skipped.`,
    );
  }

  if (criticalErrors.length > 0) {
    warnings.push("Some fields had quoting issues and were adjusted.");
  }

  return { rows: result.data, warnings };
}

async function parseExcelUpload(file: File): Promise<{
  rows: Record<string, unknown>[];
  sheetName: string;
  warnings: string[];
}> {
  try {
    const sheets = await parseExcelFile(file);

    if (sheets.length === 0) {
      throw {
        code: "no_data" as const,
        message: "The Excel file contains no sheets with data.",
      } satisfies ParseError;
    }

    const sheetIndex = sheets.findIndex((s) => s.length > 0);
    if (sheetIndex === -1) {
      throw {
        code: "no_data" as const,
        message: "All sheets in the Excel file are empty.",
      } satisfies ParseError;
    }

    const warnings: string[] = [];
    if (sheets.length > 1) {
      warnings.push(
        `Multiple sheets detected. Using sheet ${sheetIndex + 1} with data.`,
      );
    }

    return {
      rows: sheets[sheetIndex],
      sheetName: `Sheet${sheetIndex + 1}`,
      warnings,
    };
  } catch (error) {
    if (error && typeof error === "object" && "code" in error) {
      throw error;
    }
    throw {
      code: "malformed" as const,
      message:
        "Unable to read the Excel file. The file may be corrupted or password-protected.",
    } satisfies ParseError;
  }
}

export async function parseUploadFile(file: File): Promise<ParsedFile> {
  const validation = validateFileMeta(file.name, file.size);
  if (!validation.valid) {
    throw {
      code: validation.code,
      message: validation.message,
    } satisfies ParseError;
  }

  const extension = getFileExtension(file.name);
  const parseWarnings: string[] = [];

  let rawRows: Record<string, unknown>[];
  let sheetName: string | undefined;

  try {
    if (extension === ".csv") {
      const parsed = await parseCsvFile(file);
      rawRows = parsed.rows;
      parseWarnings.push(...parsed.warnings);
    } else {
      const parsed = await parseExcelUpload(file);
      rawRows = parsed.rows;
      sheetName = parsed.sheetName;
      parseWarnings.push(...parsed.warnings);
    }
  } catch (error) {
    if (error && typeof error === "object" && "code" in error) {
      throw error;
    }
    throw {
      code: "read_failed",
      message: "Failed to read the file. Please try uploading again.",
    } satisfies ParseError;
  }

  if (rawRows.length === 0) {
    throw {
      code: "no_data",
      message: "No data rows found in the file.",
    } satisfies ParseError;
  }

  const headers = Object.keys(rawRows[0] ?? {}).filter(
    (h) => h.trim() !== "" && h !== "__EMPTY",
  );

  if (headers.length === 0) {
    throw {
      code: "no_headers",
      message: "No column headers detected. Ensure the first row contains headers.",
    } satisfies ParseError;
  }

  const {
    dataset,
    removedEmptyRows,
    removedDuplicateRows,
    originalRowCount,
  } = cleanData(rawRows);

  if (dataset.rowCount === 0) {
    throw {
      code: "no_data",
      message: "All rows were empty after cleaning. Please upload a file with valid data.",
    } satisfies ParseError;
  }

  const numericColumns = countNumericColumns(dataset.rows, dataset.columns);
  if (numericColumns === 0) {
    throw {
      code: "no_numeric",
      message:
        "No numeric values detected. Reports require at least one numeric column for metrics.",
    } satisfies ParseError;
  }

  if (removedEmptyRows > 0) {
    parseWarnings.push(`Removed ${removedEmptyRows} empty row(s).`);
  }
  if (removedDuplicateRows > 0) {
    parseWarnings.push(`Removed ${removedDuplicateRows} duplicate row(s).`);
  }
  if (originalRowCount !== dataset.rowCount) {
    parseWarnings.push(
      `Cleaned dataset: ${dataset.rowCount} of ${originalRowCount} rows retained.`,
    );
  }

  return {
    fileName: file.name,
    fileSize: file.size,
    extension,
    sheetName,
    dataset,
    parseWarnings,
  };
}

export function buildFileSummaryFromParsed(parsed: ParsedFile) {
  return buildFileSummary(
    parsed.fileName,
    parsed.dataset.rowCount,
    parsed.dataset.columnCount,
  );
}

export function isParseError(error: unknown): error is ParseError {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    "message" in error
  );
}
