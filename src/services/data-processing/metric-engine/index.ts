import type {
  DataRow,
  DetectedSchema,
  MetricResult,
  ReportType,
} from "../types";
import { calculateEcommerceMetrics } from "./ecommerce";
import { calculateGenericMetrics } from "./generic";
import { calculateMarketingMetrics } from "./marketing";
import { calculateSalesMetrics } from "./sales";
import { calculateSocialMetrics } from "./social";

export function calculateMetrics(
  reportType: ReportType,
  rows: DataRow[],
  schema: DetectedSchema,
  currency = "USD",
): MetricResult {
  switch (reportType) {
    case "marketing":
      return calculateMarketingMetrics(rows, schema, currency);
    case "sales":
      return calculateSalesMetrics(rows, schema, currency);
    case "ecommerce":
      return calculateEcommerceMetrics(rows, schema, currency);
    case "social":
      return calculateSocialMetrics(rows, schema);
    case "generic":
    default:
      return calculateGenericMetrics(rows, schema, currency);
  }
}

export * from "./helpers";
