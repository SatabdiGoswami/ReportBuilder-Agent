import type {
  DataRow,
  DetectedSchema,
  Insight,
  MetricResult,
  ReportType,
} from "../types";
import {
  groupByColumn,
  sumColumn,
} from "../utils/column-utils";
import { safeDivide } from "../utils/number-utils";

const INDUSTRY_BENCHMARKS = {
  marketing: { ctr: 2.0, conversionRate: 3.5 },
  sales: { refundRate: 5.0 },
  social: { engagementRate: 3.0 },
  ecommerce: { conversionRate: 2.5 },
} as const;

function createInsight(
  type: Insight["type"],
  message: string,
  severity: Insight["severity"] = "info",
): Insight {
  return { type, message, severity };
}

function analyzeMarketingInsights(
  rows: DataRow[],
  schema: DetectedSchema,
  metrics: MetricResult,
): Insight[] {
  const insights: Insight[] = [];
  const spendCol = schema.detectedColumns.spend;
  const leadsCol = schema.detectedColumns.leads;
  const campaignCol = schema.detectedColumns.campaign;
  const clicksCol = schema.detectedColumns.clicks;

  const ctrMetric = metrics.metrics.find((m) => m.key === "ctr");
  if (ctrMetric && typeof ctrMetric.value === "number") {
    if (ctrMetric.value < INDUSTRY_BENCHMARKS.marketing.ctr) {
      insights.push(
        createInsight(
          "benchmark",
          `CTR (${ctrMetric.formattedValue}) is below the industry benchmark of ${INDUSTRY_BENCHMARKS.marketing.ctr}%.`,
          "warning",
        ),
      );
    }
  }

  const convMetric = metrics.metrics.find((m) => m.key === "conversion_rate");
  if (convMetric && typeof convMetric.value === "number") {
    if (convMetric.value < INDUSTRY_BENCHMARKS.marketing.conversionRate) {
      insights.push(
        createInsight(
          "low_conversion",
          `Conversion rate (${convMetric.formattedValue}) is below the ${INDUSTRY_BENCHMARKS.marketing.conversionRate}% benchmark.`,
          "warning",
        ),
      );
    }
  }

  if (campaignCol && spendCol && leadsCol) {
    const groups = groupByColumn(rows, campaignCol);
    const totalSpend = sumColumn(rows, spendCol);
    const totalLeads = sumColumn(rows, leadsCol);

    let lowestCplCampaign = "";
    let lowestCpl = Infinity;
    let highestSpendCampaign = "";
    let highestSpend = 0;

    for (const [name, groupRows] of groups) {
      const spend = sumColumn(groupRows, spendCol);
      const leads = sumColumn(groupRows, leadsCol);
      const cpl = safeDivide(spend, leads);

      if (leads > 0 && cpl < lowestCpl) {
        lowestCpl = cpl;
        lowestCplCampaign = name;
      }
      if (spend > highestSpend) {
        highestSpend = spend;
        highestSpendCampaign = name;
      }
    }

    if (lowestCplCampaign) {
      insights.push(
        createInsight(
          "best_performer",
          `${lowestCplCampaign} has the lowest CPL at ${lowestCpl.toFixed(2)}.`,
        ),
      );
    }

    if (highestSpendCampaign && totalSpend > 0 && totalLeads > 0) {
      const groupRows = groups.get(highestSpendCampaign) ?? [];
      const spendShare = (sumColumn(groupRows, spendCol) / totalSpend) * 100;
      const leadShare = (sumColumn(groupRows, leadsCol) / totalLeads) * 100;

      if (spendShare > 25 && leadShare < spendShare - 15) {
        insights.push(
          createInsight(
            "budget_inefficiency",
            `${highestSpendCampaign} consumes ${spendShare.toFixed(0)}% of budget but produces only ${leadShare.toFixed(0)}% of leads.`,
            "warning",
          ),
        );
      }
    }
  }

  if (metrics.topPerformers.length > 0) {
    const best = metrics.topPerformers[0];
    insights.push(
      createInsight(
        "best_performer",
        `${best.name} is the top performer by ${best.metric} (${best.formattedValue}).`,
      ),
    );
  }

  if (metrics.bottomPerformers.length > 0) {
    const worst = metrics.bottomPerformers[0];
    insights.push(
      createInsight(
        "worst_performer",
        `${worst.name} is the weakest performer by ${worst.metric} (${worst.formattedValue}).`,
        "warning",
      ),
    );
  }

  if (clicksCol && rows.length >= 2) {
    const midpoint = Math.floor(rows.length / 2);
    const firstHalf = rows.slice(0, midpoint);
    const secondHalf = rows.slice(midpoint);
    const firstClicks = sumColumn(firstHalf, clicksCol);
    const secondClicks = sumColumn(secondHalf, clicksCol);
    const change = safeDivide(secondClicks - firstClicks, firstClicks) * 100;

    if (change > 10) {
      insights.push(
        createInsight("growth", `Clicks increased by ${change.toFixed(0)}% in the second half of the dataset.`),
      );
    } else if (change < -10) {
      insights.push(
        createInsight("decline", `Clicks declined by ${Math.abs(change).toFixed(0)}% in the second half of the dataset.`, "warning"),
      );
    }
  }

  return insights;
}

function analyzeSalesInsights(
  rows: DataRow[],
  schema: DetectedSchema,
  metrics: MetricResult,
): Insight[] {
  const insights: Insight[] = [];
  const revenueCol = schema.detectedColumns.revenue;
  const ordersCol = schema.detectedColumns.orders;

  const refundMetric = metrics.metrics.find((m) => m.key === "refund_rate");
  if (refundMetric && typeof refundMetric.value === "number") {
    if (refundMetric.value > INDUSTRY_BENCHMARKS.sales.refundRate) {
      insights.push(
        createInsight(
          "risk",
          `Refund rate (${refundMetric.formattedValue}) exceeds the ${INDUSTRY_BENCHMARKS.sales.refundRate}% threshold.`,
          "critical",
        ),
      );
    }
  }

  if (revenueCol && rows.length >= 2) {
    const midpoint = Math.floor(rows.length / 2);
    const firstRevenue = sumColumn(rows.slice(0, midpoint), revenueCol);
    const secondRevenue = sumColumn(rows.slice(midpoint), revenueCol);
    const change = safeDivide(secondRevenue - firstRevenue, firstRevenue) * 100;

    if (change > 5) {
      insights.push(
        createInsight("growth", `Revenue increased by ${change.toFixed(0)}% in the second half of the period.`),
      );
    } else if (change < -5) {
      insights.push(
        createInsight("decline", `Revenue declined by ${Math.abs(change).toFixed(0)}% in the second half of the period.`, "warning"),
      );
    }
  }

  if (metrics.topPerformers.length > 0) {
    insights.push(
      createInsight(
        "best_performer",
        `${metrics.topPerformers[0].name} is the top-selling item (${metrics.topPerformers[0].formattedValue}).`,
      ),
    );
  }

  if (metrics.bottomPerformers.length > 0) {
    insights.push(
      createInsight(
        "worst_performer",
        `${metrics.bottomPerformers[0].name} is among the lowest-selling items.`,
        "warning",
      ),
    );
  }

  if (ordersCol) {
    const totalOrders = sumColumn(rows, ordersCol);
    if (totalOrders < rows.length * 0.5) {
      insights.push(
        createInsight(
          "low_conversion",
          "Order volume is low relative to data rows — review conversion funnel.",
          "warning",
        ),
      );
    }
  }

  return insights;
}

function analyzeSocialInsights(
  metrics: MetricResult,
): Insight[] {
  const insights: Insight[] = [];

  const engagementMetric = metrics.metrics.find((m) => m.key === "engagement_rate");
  if (engagementMetric && typeof engagementMetric.value === "number") {
    if (engagementMetric.value < INDUSTRY_BENCHMARKS.social.engagementRate) {
      insights.push(
        createInsight(
          "benchmark",
          `Engagement rate (${engagementMetric.formattedValue}) is below the ${INDUSTRY_BENCHMARKS.social.engagementRate}% benchmark.`,
          "warning",
        ),
      );
    } else {
      insights.push(
        createInsight(
          "growth",
          `Engagement rate (${engagementMetric.formattedValue}) exceeds industry benchmarks.`,
        ),
      );
    }
  }

  if (metrics.topPerformers.length > 0) {
    insights.push(
      createInsight(
        "best_performer",
        `"${metrics.topPerformers[0].name}" is the top post (${metrics.topPerformers[0].formattedValue}).`,
      ),
    );
  }

  if (metrics.bottomPerformers.length > 0) {
    insights.push(
      createInsight(
        "worst_performer",
        `"${metrics.bottomPerformers[0].name}" has the lowest engagement.`,
        "warning",
      ),
    );
  }

  return insights;
}

function analyzeGenericInsights(metrics: MetricResult): Insight[] {
  const insights: Insight[] = [];

  if (metrics.topPerformers.length > 0) {
    insights.push(
      createInsight(
        "best_performer",
        `${metrics.topPerformers[0].name} leads with ${metrics.topPerformers[0].formattedValue}.`,
      ),
    );
  }

  if (metrics.metrics.length > 0) {
    insights.push(
      createInsight(
        "general",
        `Analyzed ${metrics.metrics.length} key numeric metrics across the dataset.`,
      ),
    );
  }

  return insights;
}

export function generateInsights(
  reportType: ReportType,
  rows: DataRow[],
  schema: DetectedSchema,
  metrics: MetricResult,
): Insight[] {
  switch (reportType) {
    case "marketing":
      return analyzeMarketingInsights(rows, schema, metrics);
    case "sales":
    case "ecommerce":
      return analyzeSalesInsights(rows, schema, metrics);
    case "social":
      return analyzeSocialInsights(metrics);
    default:
      return analyzeGenericInsights(metrics);
  }
}
