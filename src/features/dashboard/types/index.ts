export type ReportStatus = "completed" | "draft" | "processing";

export type KpiMetric = {
  id: string;
  label: string;
  value: number;
  suffix?: string;
  prefix?: string;
  description: string;
  trend: {
    value: string;
    direction: "up" | "down" | "neutral";
  };
  icon: string;
};

export type QuickAction = {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: string;
};

export type Report = {
  id: string;
  client: string;
  reportType: string;
  generatedAt: string;
  status: ReportStatus;
};

export type ActivityType =
  | "csv_uploaded"
  | "report_generated"
  | "report_downloaded"
  | "account_created";

export type ActivityItem = {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  timestamp: string;
};

export type UsageInfo = {
  currentPlan: string;
  reportsRemaining: number;
  reportsLimit: number;
  monthlyUsage: number;
  monthlyLimit: number;
};

export type ReportPreviewData = {
  executiveSummary: string;
  keyMetrics: { label: string; value: string }[];
  recommendations: string[];
};

export type DashboardData = {
  kpis: KpiMetric[];
  quickActions: QuickAction[];
  reports: Report[];
  activities: ActivityItem[];
  usage: UsageInfo;
  reportPreview: ReportPreviewData;
};
