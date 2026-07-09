"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

import { Input } from "@/components/ui";
import { apiGet } from "@/lib/api/fetch";
import type { Client, Report, ReportTemplate } from "@/types/database";

type SearchResults = {
  clients: Client[];
  reports: Report[];
  templates: ReportTemplate[];
  metrics: Array<{
    id: string;
    label: string;
    formatted_value: string;
    report_id: string;
    reports?: { title: string } | null;
  }>;
};

export function GlobalSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (query.length < 2) {
      setResults(null);
      return;
    }

    const timer = setTimeout(() => {
      apiGet<SearchResults>(`/api/search?q=${encodeURIComponent(query)}`)
        .then(setResults)
        .catch(() => setResults(null));
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const hasResults = results && (
    results.clients.length > 0 ||
    results.reports.length > 0 ||
    results.templates.length > 0 ||
    results.metrics.length > 0
  );

  return (
    <div className="relative w-full max-w-md">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        placeholder="Search reports, clients..."
        className="pl-9"
        value={query}
        onChange={(e) => { setQuery(e.target.value); setIsOpen(true); }}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setTimeout(() => setIsOpen(false), 200)}
      />

      {isOpen && query.length >= 2 && (
        <div className="absolute top-full z-50 mt-2 w-full rounded-xl border border-white/[0.08] bg-card p-2 shadow-premium-lg">
          {!hasResults ? (
            <p className="px-3 py-4 text-sm text-muted-foreground">No results found.</p>
          ) : (
            <div className="max-h-80 overflow-y-auto">
              {results!.reports.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/[0.04]"
                  onMouseDown={() => router.push(`/reports/${r.id}`)}
                >
                  <span className="font-medium">{r.title}</span>
                  <span className="ml-2 text-muted-foreground">Report</span>
                </button>
              ))}
              {results!.clients.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/[0.04]"
                  onMouseDown={() => router.push("/clients")}
                >
                  <span className="font-medium">{c.name}</span>
                  <span className="ml-2 text-muted-foreground">Client</span>
                </button>
              ))}
              {results!.metrics.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/[0.04]"
                  onMouseDown={() => router.push(`/reports/${m.report_id}`)}
                >
                  <span className="font-medium">{m.label}: {m.formatted_value}</span>
                  <span className="ml-2 text-muted-foreground">Metric</span>
                </button>
              ))}
              {results!.templates.map((t) => (
                <Link
                  key={t.id}
                  href={`/upload?template=${t.slug}`}
                  className="block rounded-lg px-3 py-2 text-sm hover:bg-white/[0.04]"
                >
                  <span className="font-medium">{t.name}</span>
                  <span className="ml-2 text-muted-foreground">Template</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
