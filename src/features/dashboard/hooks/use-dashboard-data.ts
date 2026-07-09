"use client";

import { useQuery } from "@tanstack/react-query";

import { apiGet } from "@/lib/api/fetch";

export type DashboardApiData = {
  kpis: {
    totalReports: number;
    reportsThisMonth: number;
    totalClients: number;
    hoursSaved: number;
  };
  recentReports: Array<{
    id: string;
    client: string;
    reportType: string;
    generatedAt: string;
    status: string;
  }>;
  activities: Array<{
    id: string;
    type: string;
    title: string;
    description: string;
    timestamp: string;
  }>;
  usage: {
    currentPlan: string;
    reportsRemaining: number;
    reportsLimit: number;
    monthlyUsage: number;
    monthlyLimit: number;
  };
  analytics: {
    byType: Record<string, number>;
    byMonth: Array<{ month: string; count: number }>;
    mostUsedTemplate: string;
  };
  reportPreview: {
    executiveSummary: string;
    keyMetrics: Array<{ label: string; value: string }>;
    recommendations: string[];
  } | null;
};

export function useDashboardData() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: () => apiGet<DashboardApiData>("/api/dashboard"),
  });
}
