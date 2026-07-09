import type { DataRow } from "../types";

export function findColumn(
  columns: string[],
  aliases: string[],
): string | undefined {
  const normalizedAliases = aliases.map((a) => a.toLowerCase());

  for (const col of columns) {
    const normalized = col.toLowerCase();
    if (normalizedAliases.includes(normalized)) return col;
  }

  for (const col of columns) {
    const normalized = col.toLowerCase();
    for (const alias of normalizedAliases) {
      if (normalized.includes(alias) || alias.includes(normalized)) {
        return col;
      }
    }
  }

  return undefined;
}

export function sumColumn(rows: DataRow[], column: string): number {
  let total = 0;
  for (const row of rows) {
    const value = row[column];
    if (typeof value === "number" && Number.isFinite(value)) {
      total += value;
    }
  }
  return total;
}

export function avgColumn(rows: DataRow[], column: string): number {
  let total = 0;
  let count = 0;
  for (const row of rows) {
    const value = row[column];
    if (typeof value === "number" && Number.isFinite(value)) {
      total += value;
      count++;
    }
  }
  return count > 0 ? total / count : 0;
}

export function getNumericValues(rows: DataRow[], column: string): number[] {
  const values: number[] = [];
  for (const row of rows) {
    const value = row[column];
    if (typeof value === "number" && Number.isFinite(value)) {
      values.push(value);
    }
  }
  return values;
}

export function groupByColumn(
  rows: DataRow[],
  groupColumn: string,
): Map<string, DataRow[]> {
  const groups = new Map<string, DataRow[]>();

  for (const row of rows) {
    const key = String(row[groupColumn] ?? "Unknown");
    const existing = groups.get(key) ?? [];
    existing.push(row);
    groups.set(key, existing);
  }

  return groups;
}

export function getStringValue(row: DataRow, column: string): string {
  const value = row[column];
  if (value === null || value === undefined) return "Unknown";
  return String(value);
}
