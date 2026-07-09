import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  Database,
  Report,
  ReportMetric,
  ReportStatus,
  ReportWithMetrics,
} from "@/types/database";

export type ReportListFilters = {
  clientId?: string;
  reportType?: string;
  status?: ReportStatus;
  search?: string;
  sort?: "newest" | "oldest";
  page?: number;
  pageSize?: number;
};

export type ReportListResult = {
  reports: ReportWithMetrics[];
  total: number;
  page: number;
  pageSize: number;
};

export type SaveReportInput = {
  clientId?: string | null;
  uploadedFileId?: string | null;
  templateSlug?: string | null;
  title: string;
  reportType: string;
  tone: string;
  detailLevel?: string;
  status?: ReportStatus;
  reportPeriod?: string;
  goal?: string;
  clientName?: string;
  businessName?: string;
  executiveSummary?: string;
  markdownContent?: string;
  jsonPayload?: Record<string, unknown>;
  insights?: string[];
  recommendations?: string[];
  highlights?: string[];
  issues?: string[];
  nextSteps?: string[];
  warnings?: string[];
  confidenceScore?: number;
  detectedReportType?: string;
  processingSummary?: Record<string, unknown>;
  metrics?: Array<{
    key: string;
    label: string;
    value: string;
    formattedValue: string;
    unit?: string;
  }>;
};

export class ReportRepository {
  constructor(private supabase: SupabaseClient<Database>) {}

  async list(userId: string, filters: ReportListFilters = {}): Promise<ReportListResult> {
    const page = filters.page ?? 1;
    const pageSize = filters.pageSize ?? 10;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = this.supabase
      .from("reports")
      .select("*, clients(id, name, business_name, brand_color, logo_url)", { count: "exact" })
      .eq("user_id", userId);

    if (filters.clientId) query = query.eq("client_id", filters.clientId);
    if (filters.reportType) query = query.eq("report_type", filters.reportType);
    if (filters.status) query = query.eq("status", filters.status);
    if (filters.search) {
      query = query.or(
        `title.ilike.%${filters.search}%,client_name.ilike.%${filters.search}%,business_name.ilike.%${filters.search}%`,
      );
    }

    query = query.order("created_at", {
      ascending: filters.sort === "oldest",
    });

    const { data, error, count } = await query.range(from, to);

    if (error) throw error;

    const reports = (data ?? []).map((row) => ({
      ...row,
      report_metrics: [],
    })) as ReportWithMetrics[];

    return { reports, total: count ?? 0, page, pageSize };
  }

  async getById(userId: string, id: string): Promise<ReportWithMetrics | null> {
    const { data, error } = await this.supabase
      .from("reports")
      .select("*, clients(id, name, business_name, brand_color, logo_url, industry, notes)")
      .eq("user_id", userId)
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    const { data: metrics, error: metricsError } = await this.supabase
      .from("report_metrics")
      .select("*")
      .eq("report_id", id)
      .order("sort_order", { ascending: true });

    if (metricsError) throw metricsError;

    return { ...data, report_metrics: metrics ?? [] } as ReportWithMetrics;
  }

  async save(userId: string, input: SaveReportInput): Promise<Report> {
    const { data: report, error } = await this.supabase
      .from("reports")
      .insert({
        user_id: userId,
        client_id: input.clientId ?? null,
        uploaded_file_id: input.uploadedFileId ?? null,
        template_slug: input.templateSlug ?? null,
        title: input.title,
        report_type: input.reportType,
        tone: input.tone,
        detail_level: input.detailLevel ?? "detailed",
        status: input.status ?? "completed",
        report_period: input.reportPeriod ?? null,
        goal: input.goal ?? null,
        client_name: input.clientName ?? null,
        business_name: input.businessName ?? null,
        executive_summary: input.executiveSummary ?? null,
        markdown_content: input.markdownContent ?? null,
        json_payload: input.jsonPayload ?? {},
        insights: input.insights ?? [],
        recommendations: input.recommendations ?? [],
        highlights: input.highlights ?? [],
        issues: input.issues ?? [],
        next_steps: input.nextSteps ?? [],
        warnings: input.warnings ?? [],
        confidence_score: input.confidenceScore ?? null,
        detected_report_type: input.detectedReportType ?? null,
        processing_summary: input.processingSummary ?? null,
      })
      .select()
      .single();

    if (error) throw error;

    if (input.metrics && input.metrics.length > 0) {
      const metricRows = input.metrics.map((m, i) => ({
        report_id: report.id,
        user_id: userId,
        metric_key: m.key,
        label: m.label,
        value: m.value,
        formatted_value: m.formattedValue,
        unit: m.unit ?? null,
        sort_order: i,
      }));

      const { error: metricsError } = await this.supabase
        .from("report_metrics")
        .insert(metricRows);

      if (metricsError) throw metricsError;
    }

    return report;
  }

  async update(
    userId: string,
    id: string,
    input: Partial<SaveReportInput>,
  ): Promise<Report> {
    const { data, error } = await this.supabase
      .from("reports")
      .update({
        title: input.title,
        tone: input.tone,
        status: input.status,
        executive_summary: input.executiveSummary,
        markdown_content: input.markdownContent,
        insights: input.insights,
        recommendations: input.recommendations,
        highlights: input.highlights,
        issues: input.issues,
        next_steps: input.nextSteps,
      })
      .eq("user_id", userId)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async duplicate(userId: string, id: string): Promise<Report> {
    const original = await this.getById(userId, id);
    if (!original) throw new Error("Report not found");

    const metrics = original.report_metrics.map((m: ReportMetric) => ({
      key: m.metric_key,
      label: m.label,
      value: m.value,
      formattedValue: m.formatted_value,
      unit: m.unit ?? undefined,
    }));

    return this.save(userId, {
      clientId: original.client_id,
      uploadedFileId: original.uploaded_file_id,
      templateSlug: original.template_slug,
      title: `${original.title} (Copy)`,
      reportType: original.report_type,
      tone: original.tone,
      detailLevel: original.detail_level ?? undefined,
      status: "draft",
      reportPeriod: original.report_period ?? undefined,
      goal: original.goal ?? undefined,
      clientName: original.client_name ?? undefined,
      businessName: original.business_name ?? undefined,
      executiveSummary: original.executive_summary ?? undefined,
      markdownContent: original.markdown_content ?? undefined,
      jsonPayload: original.json_payload as Record<string, unknown>,
      insights: original.insights as string[],
      recommendations: original.recommendations as string[],
      highlights: original.highlights as string[],
      issues: original.issues as string[],
      nextSteps: original.next_steps as string[],
      warnings: original.warnings as string[],
      confidenceScore: original.confidence_score ?? undefined,
      detectedReportType: original.detected_report_type ?? undefined,
      processingSummary: original.processing_summary as Record<string, unknown>,
      metrics,
    });
  }

  async delete(userId: string, id: string): Promise<void> {
    const { error } = await this.supabase
      .from("reports")
      .delete()
      .eq("user_id", userId)
      .eq("id", id);

    if (error) throw error;
  }

  async recent(userId: string, limit = 5): Promise<Report[]> {
    const { data, error } = await this.supabase
      .from("reports")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data ?? [];
  }

  async count(userId: string): Promise<number> {
    const { count, error } = await this.supabase
      .from("reports")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    if (error) throw error;
    return count ?? 0;
  }

  async countThisMonth(userId: string): Promise<number> {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const { count, error } = await this.supabase
      .from("reports")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", startOfMonth.toISOString());

    if (error) throw error;
    return count ?? 0;
  }

  async analyticsByType(userId: string): Promise<Record<string, number>> {
    const { data, error } = await this.supabase
      .from("reports")
      .select("report_type")
      .eq("user_id", userId);

    if (error) throw error;

    const counts: Record<string, number> = {};
    for (const row of data ?? []) {
      counts[row.report_type] = (counts[row.report_type] ?? 0) + 1;
    }
    return counts;
  }

  async analyticsByMonth(userId: string, months = 6): Promise<Array<{ month: string; count: number }>> {
    const { data, error } = await this.supabase
      .from("reports")
      .select("created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (error) throw error;

    const buckets: Record<string, number> = {};
    const now = new Date();

    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      buckets[key] = 0;
    }

    for (const row of data ?? []) {
      const d = new Date(row.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (key in buckets) buckets[key]++;
    }

    return Object.entries(buckets).map(([month, count]) => ({ month, count }));
  }

  async search(userId: string, query: string, limit = 10): Promise<Report[]> {
    const { data, error } = await this.supabase
      .from("reports")
      .select("*")
      .eq("user_id", userId)
      .or(
        `title.ilike.%${query}%,client_name.ilike.%${query}%,business_name.ilike.%${query}%`,
      )
      .limit(limit);

    if (error) throw error;
    return data ?? [];
  }
}
