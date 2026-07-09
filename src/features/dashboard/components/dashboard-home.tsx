"use client";

import { Skeleton } from "@/components/ui";
import { useAuth } from "@/features/auth/hooks/use-auth";

import { useDashboardData } from "../hooks/use-dashboard-data";
import { mapDashboardData } from "../utils/map-dashboard";
import { ActivityTimeline } from "./activity-timeline";
import { QuickActionsGrid } from "./quick-action-card";
import { ReportPreview } from "./report-preview";
import { ReportTable } from "./report-table";
import { StatCardGrid } from "./stat-card";
import { UsageCard } from "./usage-card";
import { WelcomeSection } from "./welcome-section";
import { DashboardEmptyState } from "./empty-state";

export function DashboardHome() {
  const { profile } = useAuth();
  const { data: apiData, isLoading } = useDashboardData();
  const data = apiData ? mapDashboardData(apiData) : null;

  const userName = profile?.name?.split(" ")[0] ?? "there";
  const hasReports = (data?.reports.length ?? 0) > 0;

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-48 rounded-2xl" />
        <StatCardGrid metrics={[]} isLoading />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-8">
      <WelcomeSection userName={userName} />

      <StatCardGrid metrics={data.kpis} />

      <QuickActionsGrid actions={data.quickActions} />

      {!hasReports ? (
        <DashboardEmptyState variant="full" />
      ) : (
        <div className="grid gap-8 xl:grid-cols-3">
          <div className="space-y-8 xl:col-span-2">
            <ReportTable reports={data.reports} />
            <ActivityTimeline activities={data.activities} />
          </div>
          <div className="space-y-8">
            <UsageCard usage={data.usage} />
            <ReportPreview preview={data.reportPreview} />
          </div>
        </div>
      )}
    </div>
  );
}
