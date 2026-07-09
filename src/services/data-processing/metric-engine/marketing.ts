import type { DataRow, DetectedSchema, MetricResult, Performer } from "../types";
import {
  buildPerformer,
  createMetric,
  formatMoney,
  getBestWorst,
  getTopNByColumn,
  resolveColumn,
  sumOrZero,
} from "./helpers";
import { formatNumber, safeDivide } from "../utils/number-utils";

export function calculateMarketingMetrics(
  rows: DataRow[],
  schema: DetectedSchema,
  currency: string,
): MetricResult {
  const columns = Object.values(schema.detectedColumns);

  const campaignCol = resolveColumn(schema.detectedColumns, "campaign", ["campaign", "campaign_name"], columns);
  const spendCol = resolveColumn(schema.detectedColumns, "spend", ["spend", "cost", "budget"], columns);
  const clicksCol = resolveColumn(schema.detectedColumns, "clicks", ["clicks"], columns);
  const impressionsCol = resolveColumn(schema.detectedColumns, "impressions", ["impressions"], columns);
  const leadsCol = resolveColumn(schema.detectedColumns, "leads", ["leads", "conversions"], columns);

  const totalSpend = sumOrZero(rows, spendCol);
  const totalClicks = sumOrZero(rows, clicksCol);
  const totalLeads = sumOrZero(rows, leadsCol);
  const totalImpressions = sumOrZero(rows, impressionsCol);

  const ctr = safeDivide(totalClicks, totalImpressions) * 100;
  const cpc = safeDivide(totalSpend, totalClicks);
  const cpl = safeDivide(totalSpend, totalLeads);
  const conversionRate = safeDivide(totalLeads, totalClicks) * 100;

  const metrics = [
    createMetric("total_spend", "Total Spend", totalSpend, formatMoney(totalSpend, currency)),
    createMetric("total_clicks", "Total Clicks", totalClicks, formatNumber(totalClicks, { decimals: 0 })),
    createMetric("total_leads", "Total Leads", totalLeads, formatNumber(totalLeads, { decimals: 0 })),
    createMetric("total_impressions", "Total Impressions", totalImpressions, formatNumber(totalImpressions, { decimals: 0 })),
    createMetric("ctr", "CTR", ctr, `${ctr.toFixed(2)}%`),
    createMetric("cpc", "CPC", cpc, formatMoney(cpc, currency)),
    createMetric("cpl", "CPL", cpl, formatMoney(cpl, currency)),
    createMetric("conversion_rate", "Conversion Rate", conversionRate, `${conversionRate.toFixed(2)}%`),
  ];

  let topPerformers: Performer[] = [];
  let bottomPerformers: Performer[] = [];

  if (campaignCol && spendCol) {
    topPerformers = getTopNByColumn(rows, campaignCol, spendCol, 5);
    const { best } = getBestWorst(rows, campaignCol, leadsCol ?? spendCol);
    if (best) topPerformers = [best, ...topPerformers.filter((p) => p.name !== best.name)].slice(0, 5);

    if (campaignCol && leadsCol) {
      const cplPerformers = rows
        .map((row) => {
          const spend = typeof row[spendCol] === "number" ? row[spendCol] : 0;
          const leads = typeof row[leadsCol] === "number" ? row[leadsCol] : 0;
          const name = String(row[campaignCol] ?? "Unknown");
          const cplValue = safeDivide(spend, leads);
          return buildPerformer(name, "CPL", cplValue, (v) => formatMoney(v, currency));
        })
        .filter((p) => p.value > 0)
        .sort((a, b) => a.value - b.value);

      if (cplPerformers.length > 0) {
        bottomPerformers = [cplPerformers[cplPerformers.length - 1]];
      }
    }

    const spendSorted = getTopNByColumn(rows, campaignCol, spendCol, 1);
    const spendSortedAsc = getTopNByColumn(rows, campaignCol, spendCol, 1, true);
    if (spendSorted[0]) topPerformers.push(spendSorted[0]);
    if (spendSortedAsc[0]) bottomPerformers.push(spendSortedAsc[0]);
  }

  const { best: bestCampaign, worst: worstCampaign } = getBestWorst(
    rows,
    campaignCol,
    leadsCol ?? clicksCol ?? spendCol ?? "",
  );

  if (bestCampaign && !topPerformers.some((p) => p.name === bestCampaign.name)) {
    topPerformers.unshift(bestCampaign);
  }
  if (worstCampaign && !bottomPerformers.some((p) => p.name === worstCampaign.name)) {
    bottomPerformers.unshift(worstCampaign);
  }

  return {
    reportType: "marketing",
    metrics,
    topPerformers: topPerformers.slice(0, 5),
    bottomPerformers: bottomPerformers.slice(0, 3),
  };
}
