"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { m } from "framer-motion";
import {
  Copy,
  Download,
  Eye,
  FileText,
  Search,
  Share2,
  Trash2,
} from "lucide-react";

import { PageHeader } from "@/components/common";
import { Badge, Button, Input, Skeleton } from "@/components/ui";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { REPORT_TYPE_OPTIONS } from "@/features/upload/config/constants";
import { downloadMarkdown } from "@/lib/pdf/download";

import { useDeleteReport, useDuplicateReport, useReports } from "@/features/reports/hooks/use-reports";

export function HistoryPageContent() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [reportType, setReportType] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useReports({
    search: search || undefined,
    reportType: reportType === "all" ? undefined : reportType,
    status: status === "all" ? undefined : (status as "draft" | "completed" | "archived"),
    sort,
    page,
    pageSize: 10,
  });

  const deleteReport = useDeleteReport();
  const duplicateReport = useDuplicateReport();

  const totalPages = data ? Math.ceil(data.total / data.pageSize) : 1;

  return (
    <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <PageHeader
        title="Report History"
        description="Search, filter, and manage all your generated reports."
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search reports..."
            className="pl-9"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <Select value={reportType} onValueChange={(v) => { setReportType(v); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-[180px]"><SelectValue placeholder="Report type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {REPORT_TYPE_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All status</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={(v) => setSort(v as "newest" | "oldest")}>
          <SelectTrigger className="w-full sm:w-[140px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="oldest">Oldest</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : !data?.reports.length ? (
        <div className="glass-panel flex flex-col items-center justify-center rounded-2xl py-20 text-center">
          <FileText className="mb-4 h-12 w-12 text-muted-foreground" />
          <h3 className="text-lg font-semibold">No reports found</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Generate your first report to see it here.
          </p>
          <Button className="mt-6" asChild>
            <Link href="/upload">Generate Report</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {data.reports.map((report, i) => (
            <m.div
              key={report.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="glass-panel flex flex-col gap-4 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-medium">{report.title}</h3>
                  <Badge variant="outline">{report.report_type}</Badge>
                  <Badge variant={report.status === "completed" ? "success" : "secondary"}>
                    {report.status}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {report.client_name ?? "—"} · {new Date(report.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" className="gap-1" onClick={() => router.push(`/reports/${report.id}`)}>
                  <Eye className="h-3.5 w-3.5" /> View
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1"
                  onClick={() => duplicateReport.mutate(report.id)}
                >
                  <Copy className="h-3.5 w-3.5" /> Duplicate
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1"
                  onClick={() => report.markdown_content && downloadMarkdown(report.markdown_content, `${report.title}.md`)}
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1"
                  onClick={() => navigator.clipboard.writeText(window.location.origin + `/reports/${report.id}`)}
                >
                  <Share2 className="h-3.5 w-3.5" /> Share
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={() => deleteReport.mutate(report.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </m.div>
          ))}

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 pt-4">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <span className="flex items-center px-3 text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </span>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          )}
        </div>
      )}
    </m.div>
  );
}
