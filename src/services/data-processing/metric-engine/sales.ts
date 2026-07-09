import type { DataRow, DetectedSchema, MetricResult, Performer } from "../types";
import {
  createMetric,
  formatMoney,
  getBestWorst,
  getTopNByColumn,
  resolveColumn,
  sumOrZero,
} from "./helpers";
import { formatNumber, safeDivide } from "../utils/number-utils";

export function calculateSalesMetrics(
  rows: DataRow[],
  schema: DetectedSchema,
  currency: string,
): MetricResult {
  const columns = Object.values(schema.detectedColumns);

  const revenueCol = resolveColumn(schema.detectedColumns, "revenue", ["revenue", "sales"], columns);
  const ordersCol = resolveColumn(schema.detectedColumns, "orders", ["orders", "transactions"], columns);
  const unitsCol = resolveColumn(schema.detectedColumns, "units", ["units", "quantity"], columns);
  const profitCol = resolveColumn(schema.detectedColumns, "profit", ["profit", "margin"], columns);
  const productCol = resolveColumn(schema.detectedColumns, "product", ["product", "product_name", "sku"], columns);
  const refundCol = resolveColumn(schema.detectedColumns, "refund", ["refund", "refunds", "returns"], columns);

  const totalRevenue = sumOrZero(rows, revenueCol);
  const totalOrders = sumOrZero(rows, ordersCol);
  const totalUnits = sumOrZero(rows, unitsCol);
  const totalProfit = sumOrZero(rows, profitCol);
  const totalRefunds = sumOrZero(rows, refundCol);

  const aov = safeDivide(totalRevenue, totalOrders);
  const refundRate = safeDivide(totalRefunds, totalOrders) * 100;

  const metrics = [
    createMetric("total_revenue", "Total Revenue", totalRevenue, formatMoney(totalRevenue, currency)),
    createMetric("total_orders", "Total Orders", totalOrders, formatNumber(totalOrders, { decimals: 0 })),
    createMetric("average_order_value", "Average Order Value", aov, formatMoney(aov, currency)),
    createMetric("total_units", "Total Units", totalUnits, formatNumber(totalUnits, { decimals: 0 })),
    createMetric("total_profit", "Total Profit", totalProfit, formatMoney(totalProfit, currency)),
    createMetric("refund_rate", "Refund Rate", refundRate, `${refundRate.toFixed(2)}%`),
  ];

  let topPerformers: Performer[] = [];
  let bottomPerformers: Performer[] = [];

  if (productCol && revenueCol) {
    topPerformers = getTopNByColumn(rows, productCol, revenueCol, 5);
    bottomPerformers = getTopNByColumn(rows, productCol, revenueCol, 3, true);
  }

  const { best, worst } = getBestWorst(rows, productCol, revenueCol ?? ordersCol ?? "");
  if (best && !topPerformers.some((p) => p.name === best.name)) {
    topPerformers.unshift(best);
  }
  if (worst) {
    bottomPerformers.unshift(worst);
  }

  return {
    reportType: "sales",
    metrics,
    topPerformers: topPerformers.slice(0, 5),
    bottomPerformers: bottomPerformers.slice(0, 3),
  };
}
