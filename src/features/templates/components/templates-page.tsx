"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { m } from "framer-motion";
import { LayoutTemplate } from "lucide-react";

import { PageHeader } from "@/components/common";
import { Badge, Button, Skeleton } from "@/components/ui";
import { apiGet } from "@/lib/api/fetch";
import type { ReportTemplate } from "@/types/database";

export function TemplatesPageContent() {
  const { data, isLoading } = useQuery({
    queryKey: ["templates"],
    queryFn: () => apiGet<{ templates: ReportTemplate[] }>("/api/templates").then((r) => r.templates),
  });

  return (
    <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <PageHeader
        title="Report Templates"
        description="Choose a template before generating your next report."
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data?.map((template, i) => (
            <m.div
              key={template.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-panel rounded-2xl p-6"
            >
              <div className="flex items-start justify-between">
                <LayoutTemplate className="h-8 w-8 text-primary" />
                {template.is_system && <Badge variant="secondary">System</Badge>}
              </div>
              <h3 className="mt-4 font-semibold">{template.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{template.description}</p>
              <p className="mt-2 text-xs text-muted-foreground capitalize">{template.report_type} · {template.tone}</p>
              <Button className="mt-4 w-full" variant="outline" asChild>
                <Link href={`/upload?template=${template.slug}`}>Use Template</Link>
              </Button>
            </m.div>
          ))}
        </div>
      )}
    </m.div>
  );
}
