"use client";

import { useQuery } from "@tanstack/react-query";
import { m } from "framer-motion";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { PageHeader } from "@/components/common";
import { Skeleton } from "@/components/ui";
import { apiGet } from "@/lib/api/fetch";
import type { DashboardApiData } from "@/features/dashboard/hooks/use-dashboard-data";

const COLORS = ["#6366f1", "#8b5cf6", "#a78bfa", "#c4b5fd", "#ddd6fe"];

export function AnalyticsPageContent() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => apiGet<DashboardApiData>("/api/dashboard"),
  });

  const byType = data
    ? Object.entries(data.analytics.byType).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <PageHeader title="Analytics" description="Track report generation trends and usage patterns." />

      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="glass-panel rounded-2xl p-6">
            <h2 className="mb-4 text-sm font-medium">Reports Per Month</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.analytics.byMonth ?? []}>
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="glass-panel rounded-2xl p-6">
            <h2 className="mb-4 text-sm font-medium">Report Types</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={byType} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {byType.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="glass-panel rounded-2xl p-6 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="text-center">
                <p className="text-2xl font-bold">{data?.kpis.totalReports ?? 0}</p>
                <p className="text-sm text-muted-foreground">Total Reports</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{data?.kpis.reportsThisMonth ?? 0}</p>
                <p className="text-sm text-muted-foreground">This Month</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{data?.kpis.totalClients ?? 0}</p>
                <p className="text-sm text-muted-foreground">Clients</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{data?.analytics.mostUsedTemplate ?? "—"}</p>
                <p className="text-sm text-muted-foreground">Top Template</p>
              </div>
            </div>
          </section>
        </div>
      )}
    </m.div>
  );
}
