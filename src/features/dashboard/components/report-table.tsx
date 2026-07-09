"use client";

import Link from "next/link";
import { m } from "framer-motion";
import { Download, Eye, Trash2 } from "lucide-react";

import { Badge, Button } from "@/components/ui";
import { cn } from "@/utils";

import type { Report, ReportStatus } from "../types";
import { DashboardEmptyState } from "./empty-state";

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
}

function statusVariant(status: ReportStatus) {
  switch (status) {
    case "completed":
      return "success" as const;
    case "processing":
      return "warning" as const;
    case "draft":
      return "secondary" as const;
  }
}

function statusLabel(status: ReportStatus) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

type ReportTableProps = {
  reports: Report[];
};

export function ReportTable({ reports }: ReportTableProps) {
  if (reports.length === 0) {
    return <DashboardEmptyState variant="table" />;
  }

  return (
    <section aria-labelledby="recent-reports-heading">
      <h2
        id="recent-reports-heading"
        className="mb-4 text-lg font-semibold tracking-tight"
      >
        Recent Reports
      </h2>

      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] text-left text-muted-foreground">
                <th className="px-4 py-3 font-medium sm:px-6" scope="col">
                  Client
                </th>
                <th className="px-4 py-3 font-medium sm:px-6" scope="col">
                  Report Type
                </th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell sm:px-6" scope="col">
                  Generated Date
                </th>
                <th className="px-4 py-3 font-medium sm:px-6" scope="col">
                  Status
                </th>
                <th className="px-4 py-3 font-medium sm:px-6" scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report, index) => (
                <m.tr
                  key={report.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b border-white/[0.04] transition-colors last:border-0 hover:bg-white/[0.02]"
                >
                  <td className="px-4 py-4 font-medium sm:px-6">
                    {report.client}
                  </td>
                  <td className="px-4 py-4 text-muted-foreground sm:px-6">
                    {report.reportType}
                  </td>
                  <td className="hidden px-4 py-4 text-muted-foreground sm:table-cell sm:px-6">
                    {formatDate(report.generatedAt)}
                  </td>
                  <td className="px-4 py-4 sm:px-6">
                    <Badge
                      variant={statusVariant(report.status)}
                      className={cn(
                        report.status === "processing" && "animate-pulse",
                      )}
                    >
                      {statusLabel(report.status)}
                    </Badge>
                  </td>
                  <td className="px-4 py-4 sm:px-6">
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        aria-label={`View ${report.reportType}`}
                        asChild
                      >
                        <Link href={`/reports/${report.id}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        aria-label={`Download ${report.reportType}`}
                        disabled={report.status !== "completed"}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        aria-label={`Delete ${report.reportType}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </m.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
