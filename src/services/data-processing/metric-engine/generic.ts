import type { DataRow, DetectedSchema, MetricResult } from "../types";
import { findColumn, sumColumn } from "../utils/column-utils";
import { formatNumber } from "../utils/number-utils";
import { createMetric, formatMoney, getTopNByColumn } from "./helpers";

export function calculateGenericMetrics(
  rows: DataRow[],
  schema: DetectedSchema,
  currency: string,
): MetricResult {
  const columns = Object.keys(schema.detectedColumns).length > 0
    ? Object.values(schema.detectedColumns)
    : rows.length > 0
      ? Object.keys(rows[0])
      : [];

  const numericColumns = columns.filter((col) =>
    rows.some((row) => typeof row[col] === "number"),
  );

  const metrics = numericColumns.slice(0, 6).map((col) => {
    const total = sumColumn(rows, col);
    const isCurrency = /revenue|sales|spend|cost|amount|price|profit/i.test(col);
    return createMetric(
      col,
      col.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      total,
      isCurrency ? formatMoney(total, currency) : formatNumber(total, { decimals: 0 }),
    );
  });

  const labelCol =
    findColumn(columns, ["name", "title", "campaign", "product", "post", "category"]) ??
    columns.find((c) => !numericColumns.includes(c));

  const valueCol = numericColumns[0];
  const topPerformers =
    labelCol && valueCol
      ? getTopNByColumn(rows, labelCol, valueCol, 5)
      : [];

  const bottomPerformers =
    labelCol && valueCol
      ? getTopNByColumn(rows, labelCol, valueCol, 3, true)
      : [];

  return {
    reportType: "generic",
    metrics,
    topPerformers,
    bottomPerformers,
  };
}
