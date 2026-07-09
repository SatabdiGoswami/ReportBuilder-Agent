import type { DataRow, MetricEntry, Performer } from "../types";
import {
  groupByColumn,
  getNumericValues,
  sumColumn,
} from "../utils/column-utils";
import {
  formatCurrency,
  formatNumber,
  safeDivide,
} from "../utils/number-utils";

export function buildPerformer(
  name: string,
  metric: string,
  value: number,
  formatter: (v: number) => string = formatNumber,
): Performer {
  return {
    name,
    metric,
    value,
    formattedValue: formatter(value),
  };
}

export function getTopNByColumn(
  rows: DataRow[],
  groupColumn: string,
  valueColumn: string,
  n: number,
  ascending = false,
): Performer[] {
  const groups = groupByColumn(rows, groupColumn);
  const performers: Performer[] = [];

  for (const [name, groupRows] of groups) {
    performers.push(
      buildPerformer(name, valueColumn, sumColumn(groupRows, valueColumn)),
    );
  }

  performers.sort((a, b) => (ascending ? a.value - b.value : b.value - a.value));
  return performers.slice(0, n);
}

export function getBestWorst(
  rows: DataRow[],
  groupColumn: string | undefined,
  valueColumn: string,
): { best: Performer | null; worst: Performer | null } {
  if (!groupColumn || !valueColumn) {
    const values = getNumericValues(rows, valueColumn);
    if (values.length === 0) return { best: null, worst: null };
    const max = Math.max(...values);
    const min = Math.min(...values);
    return {
      best: buildPerformer("Top entry", valueColumn, max),
      worst: buildPerformer("Bottom entry", valueColumn, min),
    };
  }

  const top = getTopNByColumn(rows, groupColumn, valueColumn, 1);
  const bottom = getTopNByColumn(rows, groupColumn, valueColumn, 1, true);
  return {
    best: top[0] ?? null,
    worst: bottom[0] ?? null,
  };
}

export function createMetric(
  key: string,
  label: string,
  value: number | string,
  formattedValue: string,
  unit?: string,
): MetricEntry {
  return { key, label, value, formattedValue, unit };
}

export function resolveColumn(
  detectedColumns: Record<string, string>,
  field: string,
  aliases: string[],
  columns: string[],
): string | undefined {
  if (detectedColumns[field]) return detectedColumns[field];

  const normalizedAliases = aliases.map((a) => a.toLowerCase());
  for (const col of columns) {
    const normalized = col.toLowerCase();
    if (normalizedAliases.includes(normalized)) return col;
    for (const alias of normalizedAliases) {
      if (normalized.includes(alias) || alias.includes(normalized)) return col;
    }
  }
  return undefined;
}

export function sumOrZero(rows: DataRow[], column: string | undefined): number {
  if (!column) return 0;
  return sumColumn(rows, column);
}

export function calcRate(
  numerator: number,
  denominator: number,
  asPercent = true,
): string {
  const rate = safeDivide(numerator, denominator);
  return asPercent ? `${(rate * 100).toFixed(2)}%` : formatNumber(rate, { decimals: 2 });
}

export function formatMoney(value: number, currency: string): string {
  return formatCurrency(value, currency);
}
