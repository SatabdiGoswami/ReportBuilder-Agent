import type { CellValue, DataRow } from "../types";
import { normalizeHeaders } from "./normalize-header";
import {
  isLikelyNumericColumn,
  parseDateValue,
  parseNumericValue,
} from "./number-utils";

export type CleanDataResult = {
  dataset: {
    rows: DataRow[];
    columns: string[];
    rowCount: number;
    columnCount: number;
  };
  removedEmptyRows: number;
  removedDuplicateRows: number;
  originalRowCount: number;
};

function isRowEmpty(row: DataRow): boolean {
  return Object.values(row).every(
    (v) => v === null || v === undefined || String(v).trim() === "",
  );
}

function trimCellValue(value: unknown): CellValue {
  if (value === null || value === undefined) return null;
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed === "" ? null : trimmed;
  }
  return value as CellValue;
}

export function cleanData(
  rawRows: Record<string, unknown>[],
): CleanDataResult {
  const originalRowCount = rawRows.length;

  if (rawRows.length === 0) {
    return {
      dataset: { rows: [], columns: [], rowCount: 0, columnCount: 0 },
      removedEmptyRows: 0,
      removedDuplicateRows: 0,
      originalRowCount: 0,
    };
  }

  const rawHeaders = Object.keys(rawRows[0] ?? {});
  const { normalized: columns } = normalizeHeaders(rawHeaders);

  const remappedRows: Record<string, unknown>[] = rawRows.map((row) => {
    const remapped: Record<string, unknown> = {};
    rawHeaders.forEach((header, index) => {
      remapped[columns[index]] = row[header];
    });
    return remapped;
  });

  const columnSamples = new Map<string, unknown[]>();
  for (const col of columns) {
    columnSamples.set(col, []);
  }

  for (const row of remappedRows) {
    for (const col of columns) {
      const samples = columnSamples.get(col);
      if (samples && samples.length < 25) {
        samples.push(row[col]);
      }
    }
  }

  const numericColumns = new Set<string>();
  for (const col of columns) {
    const samples = columnSamples.get(col) ?? [];
    if (isLikelyNumericColumn(samples)) {
      numericColumns.add(col);
    }
  }

  const cleanedRows: DataRow[] = [];

  for (const row of remappedRows) {
    const cleaned: DataRow = {};

    for (const col of columns) {
      const raw = trimCellValue(row[col]);

      if (raw === null) {
        cleaned[col] = null;
        continue;
      }

      if (numericColumns.has(col)) {
        const num = parseNumericValue(raw);
        cleaned[col] = num;
        continue;
      }

      const date = parseDateValue(raw);
      cleaned[col] = date ?? (typeof raw === "string" ? raw : String(raw));
    }

    if (!isRowEmpty(cleaned)) {
      cleanedRows.push(cleaned);
    }
  }

  const removedEmptyRows = remappedRows.length - cleanedRows.length;

  const seen = new Set<string>();
  const dedupedRows: DataRow[] = [];

  for (const row of cleanedRows) {
    const key = JSON.stringify(row);
    if (!seen.has(key)) {
      seen.add(key);
      dedupedRows.push(row);
    }
  }

  const removedDuplicateRows = cleanedRows.length - dedupedRows.length;

  return {
    dataset: {
      rows: dedupedRows,
      columns,
      rowCount: dedupedRows.length,
      columnCount: columns.length,
    },
    removedEmptyRows,
    removedDuplicateRows,
    originalRowCount,
  };
}

export function countNumericColumns(rows: DataRow[], columns: string[]): number {
  let count = 0;
  for (const col of columns) {
    const hasNumeric = rows.some(
      (row) => typeof row[col] === "number" && row[col] !== null,
    );
    if (hasNumeric) count++;
  }
  return count;
}
