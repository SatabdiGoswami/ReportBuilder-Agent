import { mockActivities } from "./activity";
import { mockKpis } from "./kpis";
import { mockQuickActions } from "./quick-actions";
import { mockReportPreview } from "./report-preview";
import { mockReports } from "./reports";
import { mockUsage } from "./usage";
import type { DashboardData } from "../../types";

export function getMockDashboardData(): DashboardData {
  return {
    kpis: mockKpis,
    quickActions: mockQuickActions,
    reports: mockReports,
    activities: mockActivities,
    usage: mockUsage,
    reportPreview: mockReportPreview,
  };
}

export function getEmptyDashboardData(): DashboardData {
  return {
    kpis: mockKpis.map((kpi) => ({
      ...kpi,
      value: kpi.id === "total-reports" ? 0 : kpi.value,
    })),
    quickActions: mockQuickActions,
    reports: [],
    activities: mockActivities.slice(-1),
    usage: { ...mockUsage, reportsRemaining: 100, monthlyUsage: 0 },
    reportPreview: mockReportPreview,
  };
}
