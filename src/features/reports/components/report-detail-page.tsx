"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { m } from "framer-motion";
import {
  ArrowLeft,
  BarChart3,
  Copy,
  Download,
  Trash2,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { PageHeader } from "@/components/common";
import { Badge, Button, Skeleton } from "@/components/ui";
import { MarkdownView } from "@/features/report-preview/components/markdown-view";
import { downloadHtml, downloadMarkdown, downloadReportPdf } from "@/lib/pdf/download";

import { useDeleteReport, useDuplicateReport, useReport } from "../hooks/use-reports";

export function ReportDetailPageContent({ reportId }: { reportId: string }) {
  const router = useRouter();
  const { data: report, isLoading } = useReport(reportId);
  const deleteReport = useDeleteReport();
  const duplicateReport = useDuplicateReport();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Report not found.</p>
        <Button className="mt-4" asChild><Link href="/history">Back to History</Link></Button>
      </div>
    );
  }

  const metrics = report.report_metrics.map((m) => ({
    label: m.label,
    value: m.formatted_value,
    numeric: parseFloat(m.value) || 0,
  }));

  const chartData = metrics.slice(0, 6).map((m) => ({
    name: m.label.length > 12 ? `${m.label.slice(0, 12)}…` : m.label,
    value: m.numeric,
  }));

  const highlights = report.highlights as string[];
  const issues = report.issues as string[];
  const recommendations = report.recommendations as string[];
  const nextSteps = report.next_steps as string[];
  const insights = report.insights as string[];

  async function handlePdfDownload() {
    await downloadReportPdf({
      title: report!.title,
      clientName: report!.client_name ?? "Client",
      businessName: report!.business_name ?? "",
      reportPeriod: report!.report_period ?? "",
      executiveSummary: report!.executive_summary ?? "",
      metrics: metrics.map((m) => ({ label: m.label, value: m.value })),
      highlights,
      recommendations,
      generatedAt: report!.generated_at,
    }, `${report!.title}.pdf`);
  }

  return (
    <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <PageHeader
        title={report.title}
        description={`${report.client_name ?? "—"} · ${report.report_period ?? ""}`}
        actions={
          <Button variant="outline" size="sm" className="gap-2" asChild>
            <Link href="/history"><ArrowLeft className="h-4 w-4" /> History</Link>
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        <Badge variant="outline">{report.detected_report_type ?? report.report_type}</Badge>
        <Badge variant="secondary">{report.tone}</Badge>
        <Badge variant={report.status === "completed" ? "success" : "secondary"}>{report.status}</Badge>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button variant="outline" className="gap-2" onClick={() => void handlePdfDownload()}>
          <Download className="h-4 w-4" /> Download PDF
        </Button>
        <Button variant="outline" className="gap-2" onClick={() => report.markdown_content && downloadMarkdown(report.markdown_content)}>
          <Download className="h-4 w-4" /> Download Markdown
        </Button>
        <Button variant="outline" className="gap-2" onClick={() => report.markdown_content && downloadHtml(report.markdown_content)}>
          <Download className="h-4 w-4" /> Download HTML
        </Button>
        <Button variant="outline" className="gap-2" onClick={() => report.markdown_content && navigator.clipboard.writeText(report.markdown_content)}>
          <Copy className="h-4 w-4" /> Copy
        </Button>
        <Button variant="outline" className="gap-2" onClick={() => duplicateReport.mutate(report.id)}>
          <Copy className="h-4 w-4" /> Duplicate
        </Button>
        <Button variant="outline" className="gap-2 text-destructive" onClick={() => deleteReport.mutate(report.id, { onSuccess: () => router.push("/history") })}>
          <Trash2 className="h-4 w-4" /> Delete
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <section className="glass-panel rounded-2xl p-6">
            <h2 className="text-sm font-medium text-primary">Executive Summary</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{report.executive_summary}</p>
          </section>

          <section className="glass-panel rounded-2xl p-6">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-medium">
              <BarChart3 className="h-4 w-4" /> Key Metrics
            </h2>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {metrics.map((m) => (
                <div key={m.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
                  <p className="text-xs text-muted-foreground">{m.label}</p>
                  <p className="mt-1 text-lg font-semibold">{m.value}</p>
                </div>
              ))}
            </div>
            {chartData.length > 0 && (
              <div className="mt-6 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          {report.markdown_content && (
            <section className="glass-panel rounded-2xl p-6">
              <h2 className="mb-4 text-sm font-medium">Full Report</h2>
              <MarkdownView content={report.markdown_content} />
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className="glass-panel rounded-2xl p-6">
            <h3 className="text-sm font-medium">Client</h3>
            <p className="mt-2 font-medium">{report.client_name}</p>
            <p className="text-sm text-muted-foreground">{report.business_name}</p>
          </section>

          <section className="glass-panel rounded-2xl p-6">
            <h3 className="text-sm font-medium">Processing</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Generated {new Date(report.generated_at).toLocaleString()}
            </p>
            {report.confidence_score && (
              <p className="mt-1 text-sm text-muted-foreground">
                Confidence: {Math.round(report.confidence_score * 100)}%
              </p>
            )}
          </section>

          {highlights?.length > 0 && (
            <section className="glass-panel rounded-2xl p-6">
              <h3 className="text-sm font-medium">Highlights</h3>
              <ul className="mt-3 space-y-2">{highlights.map((h, i) => <li key={i} className="text-sm text-muted-foreground">• {h}</li>)}</ul>
            </section>
          )}

          {issues?.length > 0 && (
            <section className="glass-panel rounded-2xl p-6">
              <h3 className="text-sm font-medium">Issues</h3>
              <ul className="mt-3 space-y-2">{issues.map((h, i) => <li key={i} className="text-sm text-muted-foreground">• {h}</li>)}</ul>
            </section>
          )}

          {recommendations?.length > 0 && (
            <section className="glass-panel rounded-2xl p-6">
              <h3 className="text-sm font-medium">Recommendations</h3>
              <ul className="mt-3 space-y-2">{recommendations.map((h, i) => <li key={i} className="text-sm text-muted-foreground">• {h}</li>)}</ul>
            </section>
          )}

          {nextSteps?.length > 0 && (
            <section className="glass-panel rounded-2xl p-6">
              <h3 className="text-sm font-medium">Next Steps</h3>
              <ol className="mt-3 list-decimal space-y-2 pl-4">{nextSteps.map((h, i) => <li key={i} className="text-sm text-muted-foreground">{h}</li>)}</ol>
            </section>
          )}

          {insights?.length > 0 && (
            <section className="glass-panel rounded-2xl p-6">
              <h3 className="text-sm font-medium">Insights Timeline</h3>
              <ul className="mt-3 space-y-2">{insights.map((h, i) => <li key={i} className="text-sm text-muted-foreground">• {h}</li>)}</ul>
            </section>
          )}
        </div>
      </div>
    </m.div>
  );
}
