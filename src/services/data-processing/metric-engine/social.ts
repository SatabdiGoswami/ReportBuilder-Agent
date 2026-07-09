import type { DataRow, DetectedSchema, MetricResult, Performer } from "../types";
import {
  createMetric,
  getBestWorst,
  getTopNByColumn,
  resolveColumn,
  sumOrZero,
} from "./helpers";
import { formatNumber, safeDivide } from "../utils/number-utils";

export function calculateSocialMetrics(
  rows: DataRow[],
  schema: DetectedSchema,
): MetricResult {
  const columns = Object.values(schema.detectedColumns);

  const likesCol = resolveColumn(schema.detectedColumns, "likes", ["likes", "reactions"], columns);
  const reachCol = resolveColumn(schema.detectedColumns, "reach", ["reach", "impressions"], columns);
  const commentsCol = resolveColumn(schema.detectedColumns, "comments", ["comments"], columns);
  const sharesCol = resolveColumn(schema.detectedColumns, "shares", ["shares", "retweets"], columns);
  const engagementCol = resolveColumn(schema.detectedColumns, "engagement", ["engagement"], columns);
  const postCol = resolveColumn(schema.detectedColumns, "post", ["post", "content", "caption"], columns);

  const totalLikes = sumOrZero(rows, likesCol);
  const totalReach = sumOrZero(rows, reachCol);
  const totalComments = sumOrZero(rows, commentsCol);
  const totalShares = sumOrZero(rows, sharesCol);
  const totalEngagement = engagementCol
    ? sumOrZero(rows, engagementCol)
    : totalLikes + totalComments + totalShares;

  const engagementRate = safeDivide(totalEngagement, totalReach) * 100;

  const metrics = [
    createMetric("total_reach", "Total Reach", totalReach, formatNumber(totalReach, { decimals: 0 })),
    createMetric("total_likes", "Total Likes", totalLikes, formatNumber(totalLikes, { decimals: 0 })),
    createMetric("total_comments", "Total Comments", totalComments, formatNumber(totalComments, { decimals: 0 })),
    createMetric("total_shares", "Total Shares", totalShares, formatNumber(totalShares, { decimals: 0 })),
    createMetric("engagement_rate", "Engagement Rate", engagementRate, `${engagementRate.toFixed(2)}%`),
    createMetric("total_engagement", "Total Engagement", totalEngagement, formatNumber(totalEngagement, { decimals: 0 })),
  ];

  const engagementMetricCol = engagementCol ?? likesCol ?? reachCol;
  let topPerformers: Performer[] = [];
  let bottomPerformers: Performer[] = [];

  if (postCol && engagementMetricCol) {
    topPerformers = getTopNByColumn(rows, postCol, engagementMetricCol, 5);
    bottomPerformers = getTopNByColumn(rows, postCol, engagementMetricCol, 3, true);
  }

  const { best: topPost, worst: worstPost } = getBestWorst(
    rows,
    postCol,
    engagementMetricCol ?? "",
  );

  if (topPost) topPerformers.unshift(topPost);
  if (worstPost) bottomPerformers.unshift(worstPost);

  return {
    reportType: "social",
    metrics,
    topPerformers: topPerformers.slice(0, 5),
    bottomPerformers: bottomPerformers.slice(0, 3),
  };
}
