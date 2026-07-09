import type { ReportType } from "../types";

export type ColumnPattern = {
  field: string;
  aliases: string[];
  weight: number;
  required?: boolean;
};

export type ReportTypePattern = {
  reportType: ReportType;
  patterns: ColumnPattern[];
  requiredFields: string[];
};

export const REPORT_TYPE_PATTERNS: ReportTypePattern[] = [
  {
    reportType: "marketing",
    requiredFields: ["campaign", "spend"],
    patterns: [
      { field: "campaign", aliases: ["campaign", "campaign_name", "ad_campaign", "campaign_id"], weight: 3, required: true },
      { field: "spend", aliases: ["spend", "cost", "budget", "ad_spend", "amount_spent"], weight: 3, required: true },
      { field: "clicks", aliases: ["clicks", "link_clicks", "total_clicks"], weight: 2 },
      { field: "impressions", aliases: ["impressions", "views", "ad_impressions"], weight: 2 },
      { field: "leads", aliases: ["leads", "conversions", "signups", "registrations"], weight: 2 },
      { field: "ctr", aliases: ["ctr", "click_through_rate", "click_rate"], weight: 1 },
      { field: "cpc", aliases: ["cpc", "cost_per_click"], weight: 1 },
      { field: "cpl", aliases: ["cpl", "cost_per_lead", "cost_per_conversion"], weight: 1 },
    ],
  },
  {
    reportType: "sales",
    requiredFields: ["revenue", "orders"],
    patterns: [
      { field: "revenue", aliases: ["revenue", "sales", "total_sales", "gross_revenue", "amount"], weight: 3, required: true },
      { field: "orders", aliases: ["orders", "order_count", "transactions", "units_sold"], weight: 3, required: true },
      { field: "units", aliases: ["units", "quantity", "qty", "items"], weight: 2 },
      { field: "profit", aliases: ["profit", "margin", "net_profit", "gross_profit"], weight: 2 },
      { field: "product", aliases: ["product", "product_name", "item", "sku"], weight: 2 },
      { field: "refund", aliases: ["refund", "refunds", "returns", "refund_rate"], weight: 1 },
      { field: "aov", aliases: ["aov", "average_order_value", "avg_order_value"], weight: 1 },
    ],
  },
  {
    reportType: "ecommerce",
    requiredFields: ["revenue", "orders"],
    patterns: [
      { field: "revenue", aliases: ["revenue", "sales", "gmv", "total_revenue"], weight: 3, required: true },
      { field: "orders", aliases: ["orders", "order_count", "transactions"], weight: 3, required: true },
      { field: "product", aliases: ["product", "product_name", "item", "sku", "category"], weight: 2 },
      { field: "units", aliases: ["units", "quantity", "items_sold"], weight: 2 },
      { field: "cart", aliases: ["cart", "cart_abandonment", "abandoned_carts"], weight: 1 },
      { field: "conversion", aliases: ["conversion", "conversion_rate", "cvr"], weight: 2 },
      { field: "traffic", aliases: ["traffic", "sessions", "visitors", "pageviews"], weight: 1 },
    ],
  },
  {
    reportType: "social",
    requiredFields: ["likes", "reach"],
    patterns: [
      { field: "likes", aliases: ["likes", "reactions", "hearts", "favorites"], weight: 3, required: true },
      { field: "reach", aliases: ["reach", "impressions", "views", "audience_reach"], weight: 3, required: true },
      { field: "engagement", aliases: ["engagement", "engagement_rate", "interactions"], weight: 2 },
      { field: "comments", aliases: ["comments", "replies"], weight: 2 },
      { field: "shares", aliases: ["shares", "retweets", "reposts", "forwards"], weight: 2 },
      { field: "post", aliases: ["post", "post_name", "content", "caption", "title"], weight: 2 },
      { field: "followers", aliases: ["followers", "subscribers", "fans"], weight: 1 },
    ],
  },
  {
    reportType: "generic",
    requiredFields: [],
    patterns: [],
  },
];

export function findMatchingColumn(
  columns: string[],
  aliases: string[],
): string | undefined {
  const normalizedColumns = columns.map((c) => c.toLowerCase());

  for (const alias of aliases) {
    const exact = normalizedColumns.find((c) => c === alias.toLowerCase());
    if (exact) return columns[normalizedColumns.indexOf(exact)];
  }

  for (const alias of aliases) {
    const partial = normalizedColumns.find(
      (c) => c.includes(alias.toLowerCase()) || alias.toLowerCase().includes(c),
    );
    if (partial) return columns[normalizedColumns.indexOf(partial)];
  }

  return undefined;
}
