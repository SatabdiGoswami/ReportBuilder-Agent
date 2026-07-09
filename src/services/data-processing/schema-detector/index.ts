import type { DetectedSchema, ReportType } from "../types";
import {
  findMatchingColumn,
  REPORT_TYPE_PATTERNS,
  type ReportTypePattern,
} from "./patterns";

function scoreReportType(
  columns: string[],
  pattern: ReportTypePattern,
): { score: number; detectedColumns: Record<string, string>; matched: number; total: number } {
  const detectedColumns: Record<string, string> = {};
  let score = 0;
  let matched = 0;
  let totalWeight = 0;

  for (const colPattern of pattern.patterns) {
    totalWeight += colPattern.weight;
    const match = findMatchingColumn(columns, colPattern.aliases);
    if (match) {
      detectedColumns[colPattern.field] = match;
      score += colPattern.weight;
      matched++;
    }
  }

  const confidence = totalWeight > 0 ? score / totalWeight : 0;

  return { score: confidence, detectedColumns, matched, total: pattern.patterns.length };
}

function getMissingRequired(
  pattern: ReportTypePattern,
  detectedColumns: Record<string, string>,
): string[] {
  return pattern.requiredFields.filter((field) => !detectedColumns[field]);
}

export function detectSchema(
  columns: string[],
  userReportType?: string,
): DetectedSchema {
  const warnings: string[] = [];

  if (columns.length === 0) {
    return {
      reportType: "generic",
      confidence: 0,
      detectedColumns: {},
      missingRequiredColumns: [],
      warnings: ["No columns detected in dataset."],
    };
  }

  const scores = REPORT_TYPE_PATTERNS.filter((p) => p.reportType !== "generic").map(
    (pattern) => ({
      pattern,
      ...scoreReportType(columns, pattern),
    }),
  );

  scores.sort((a, b) => b.score - a.score);
  const best = scores[0];

  let reportType: ReportType = "generic";
  let confidence = 0;
  let detectedColumns: Record<string, string> = {};

  if (best && best.score >= 0.25) {
    reportType = best.pattern.reportType;
    confidence = Math.round(best.score * 100) / 100;
    detectedColumns = best.detectedColumns;
  } else {
    warnings.push(
      "Could not confidently match a report type. Using generic analysis.",
    );
    for (const col of columns) {
      detectedColumns[col] = col;
    }
  }

  if (userReportType && userReportType !== reportType) {
    const userPattern = REPORT_TYPE_PATTERNS.find(
      (p) => p.reportType === userReportType,
    );
    if (userPattern) {
      const userScore = scoreReportType(columns, userPattern);
      if (userScore.score > 0) {
        warnings.push(
          `User selected "${userReportType}" but data best matches "${reportType}" (${Math.round(confidence * 100)}% confidence).`,
        );
      } else {
        warnings.push(
          `User selected "${userReportType}" but matching columns were not found.`,
        );
      }
    }
  }

  const activePattern =
    REPORT_TYPE_PATTERNS.find((p) => p.reportType === reportType) ??
    REPORT_TYPE_PATTERNS.find((p) => p.reportType === "generic")!;

  const missingRequiredColumns = getMissingRequired(activePattern, detectedColumns);

  if (missingRequiredColumns.length > 0) {
    warnings.push(
      `Missing recommended columns: ${missingRequiredColumns.join(", ")}.`,
    );
  }

  return {
    reportType,
    confidence,
    detectedColumns,
    missingRequiredColumns,
    warnings,
  };
}
