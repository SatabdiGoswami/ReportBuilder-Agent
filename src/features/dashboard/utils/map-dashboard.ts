import type { DashboardApiData } from "../hooks/use-dashboard-data";
import type { ActivityItem, KpiMetric, Report, UsageInfo } from "../types";
import { mockQuickActions } from "../data/mock/quick-actions";

export function mapDashboardData(api: DashboardApiData) {
  const kpis: KpiMetric[] = [
    {
      id: "total-reports",
      label: "Total Reports",
      value: api.kpis.totalReports,
      description: "All time",
      trend: { value: `+${api.kpis.reportsThisMonth} this month`, direction: "up" },
      icon: "file-text",
    },
    {
      id: "this-month",
      label: "This Month",
      value: api.kpis.reportsThisMonth,
      description: "Reports generated",
      trend: { value: "Current period", direction: "neutral" },
      icon: "calendar",
    },
    {
      id: "clients",
      label: "Clients",
      value: api.kpis.totalClients,
      description: "Active workspaces",
      trend: { value: "Growing", direction: "up" },
      icon: "users",
    },
    {
      id: "hours-saved",
      label: "Hours Saved",
      value: api.kpis.hoursSaved,
      suffix: "h",
      description: "Estimated time saved",
      trend: { value: "AI powered", direction: "up" },
      icon: "clock",
    },
  ];

  const reports: Report[] = api.recentReports.map((r) => ({
    id: r.id,
    client: r.client,
    reportType: r.reportType,
    generatedAt: r.generatedAt,
    status: r.status as Report["status"],
  }));

  const activities: ActivityItem[] = api.activities.map((a) => ({
    id: a.id,
    type: a.type as ActivityItem["type"],
    title: a.title,
    description: a.description,
    timestamp: a.timestamp,
  }));

  const usage: UsageInfo = api.usage;

  return {
    kpis,
    quickActions: mockQuickActions,
    reports,
    activities,
    usage,
    reportPreview: api.reportPreview ?? {
      executiveSummary: "Generate your first report to see a preview here.",
      keyMetrics: [],
      recommendations: [],
    },
    analytics: api.analytics,
  };
}
