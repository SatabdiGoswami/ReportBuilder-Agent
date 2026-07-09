"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { m } from "framer-motion";
import { Bot, Send, User } from "lucide-react";

import { PageHeader } from "@/components/common";
import { Button, Input, Skeleton } from "@/components/ui";
import { apiGet, apiPost } from "@/lib/api/fetch";
import type { Report } from "@/types/database";
import { cn } from "@/utils";

type Message = { role: "user" | "assistant"; content: string };

export function ChatPageContent() {
  const searchParams = useSearchParams();
  const initialReportId = searchParams.get("reportId");

  const [reports, setReports] = useState<Report[]>([]);
  const [reportId, setReportId] = useState(initialReportId ?? "");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [reportsLoading, setReportsLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiGet<{ reports: Report[] }>("/api/reports?pageSize=50")
      .then((r) => {
        setReports(r.reports);
        if (!reportId && r.reports[0]) setReportId(r.reports[0].id);
      })
      .finally(() => setReportsLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage() {
    if (!input.trim() || !reportId || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setLoading(true);
    try {
      const res = await apiPost<{ reply: string; sessionId: string }>(
        "/api/chat",
        { reportId, message: userMsg, sessionId },
      );
      setSessionId(res.sessionId);
      setMessages((prev) => [...prev, { role: "assistant", content: res.reply }]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to get response";
      setMessages((prev) => [...prev, { role: "assistant", content: msg }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex h-[calc(100vh-8rem)] flex-col space-y-4"
    >
      <PageHeader
        title="Report Chat"
        description="Ask questions about your reports using only verified metrics."
      />

      <div>
        <label htmlFor="report-select" className="text-sm font-medium">
          Report
        </label>
        {reportsLoading ? (
          <Skeleton className="mt-1.5 h-10 rounded-xl" />
        ) : (
          <select
            id="report-select"
            className="mt-1.5 w-full max-w-md rounded-xl border border-white/[0.08] bg-card px-3 py-2 text-sm"
            value={reportId}
            onChange={(e) => {
              setReportId(e.target.value);
              setMessages([]);
              setSessionId(undefined);
            }}
          >
            {reports.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="glass-panel flex flex-1 flex-col overflow-hidden rounded-2xl">
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {messages.length === 0 && !loading && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <Bot className="mb-4 h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground">
                Select a report and ask a question
              </p>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className={cn(
                "flex gap-3",
                msg.role === "user" ? "justify-end" : "justify-start",
              )}
            >
              {msg.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15">
                  <Bot className="h-4 w-4 text-primary" />
                </div>
              )}
              <div
                className={cn(
                  "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm",
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-white/[0.04]",
                )}
              >
                {msg.content}
              </div>
              {msg.role === "user" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.06]">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15">
                <Bot className="h-4 w-4 animate-pulse text-primary" />
              </div>
              <div className="rounded-2xl bg-white/[0.04] px-4 py-2.5 text-sm text-muted-foreground">
                Thinking...
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="border-t border-white/[0.06] p-4">
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
          >
            <Input
              placeholder="Ask about this report..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={!reportId || loading}
              aria-label="Chat message"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || !reportId || loading}
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </m.div>
  );
}

