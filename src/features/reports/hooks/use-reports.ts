"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiGet, apiPost, apiDelete } from "@/lib/api/fetch";
import type { ReportListFilters } from "@/repositories/report.repository";
import type { Report, ReportWithMetrics } from "@/types/database";

export function useReports(filters: ReportListFilters = {}) {
  const params = new URLSearchParams();
  if (filters.clientId) params.set("clientId", filters.clientId);
  if (filters.reportType) params.set("reportType", filters.reportType);
  if (filters.status) params.set("status", filters.status);
  if (filters.search) params.set("search", filters.search);
  if (filters.sort) params.set("sort", filters.sort);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.pageSize) params.set("pageSize", String(filters.pageSize));

  return useQuery({
    queryKey: ["reports", filters],
    queryFn: () =>
      apiGet<{ reports: ReportWithMetrics[]; total: number; page: number; pageSize: number }>(
        `/api/reports?${params}`,
      ),
  });
}

export function useReport(id: string) {
  return useQuery({
    queryKey: ["report", id],
    queryFn: () => apiGet<{ report: ReportWithMetrics }>(`/api/reports/${id}`).then((r) => r.report),
    enabled: Boolean(id),
  });
}

export function useDeleteReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/api/reports/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reports"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDuplicateReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiPost<{ report: Report }>(`/api/reports/${id}/duplicate`).then((r) => r.report),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reports"] }),
  });
}

export function useSaveReportFromWorkflow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: unknown) =>
      apiPost<{ report: Report }>("/api/reports/save", body).then((r) => r.report),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reports"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
