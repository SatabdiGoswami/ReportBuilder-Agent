import type { DataRow, DetectedSchema, MetricResult } from "../types";
import {
  createMetric,
  formatMoney,
  getTopNByColumn,
  resolveColumn,
  sumOrZero,
} from "./helpers";
import { formatNumber, safeDivide } from "../utils/number-utils";

export function calculateEcommerceMetrics(
  rows: DataRow[],
  schema: DetectedSchema,
  currency: string,
): MetricResult {
  const columns = Object.values(schema.detectedColumns);

  const revenueCol = resolveColumn(schema.detectedColumns, "revenue", ["revenue", "gmv", "sales"], columns);
  const ordersCol = resolveColumn(schema.detectedColumns, "orders", ["orders", "transactions"], columns);
  const productCol = resolveColumn(schema.detectedColumns, "product", ["product", "category", "sku"], columns);
  const unitsCol = resolveColumn(schema.detectedColumns, "units", ["units", "quantity"], columns);
  const conversionCol = resolveColumn(schema.detectedColumns, "conversion", ["conversion", "conversion_rate"], columns);
  const trafficCol = resolveColumn(schema.detectedColumns, "traffic", ["traffic", "sessions", "visitors"], columns);

  const totalRevenue = sumOrZero(rows, revenueCol);
  const totalOrders = sumOrZero(rows, ordersCol);
  const totalUnits = sumOrZero(rows, unitsCol);
  const totalTraffic = sumOrZero(rows, trafficCol);

  const aov = safeDivide(totalRevenue, totalOrders);
  const conversionRate = conversionCol
    ? sumOrZero(rows, conversionCol) / Math.max(rows.length, 1)
    : safeDivide(totalOrders, totalTraffic) * 100;

  const metrics = [
    createMetric("total_revenue", "Total Revenue", totalRevenue, formatMoney(totalRevenue, currency)),
    createMetric("total_orders", "Total Orders", totalOrders, formatNumber(totalOrders, { decimals: 0 })),
    createMetric("average_order_value", "Average Order Value", aov, formatMoney(aov, currency)),
    createMetric("total_units", "Units Sold", totalUnits, formatNumber(totalUnits, { decimals: 0 })),
    createMetric("conversion_rate", "Conversion Rate", conversionRate, `${conversionRate.toFixed(2)}%`),
    createMetric("total_traffic", "Total Traffic", totalTraffic, formatNumber(totalTraffic, { decimals: 0 })),
  ];

  const topPerformers =
    productCol && revenueCol
      ? getTopNByColumn(rows, productCol, revenueCol, 5)
      : [];

  const bottomPerformers =
    productCol && revenueCol
      ? getTopNByColumn(rows, productCol, revenueCol, 3, true)
      : [];

  return {
    reportType: "ecommerce",
    metrics,
    topPerformers,
    bottomPerformers,
  };
}
