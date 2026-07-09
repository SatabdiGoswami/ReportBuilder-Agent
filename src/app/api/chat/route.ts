import { z } from "zod";

import { createServerSupabaseClient } from "@/services/supabase/server";
import { ReportRepository } from "@/repositories/report.repository";
import { chatAboutReport } from "@/services/chat/report-chat.service";
import { getRateLimitKey, rateLimit } from "@/lib/security/rate-limit";

const messageSchema = z.object({
  reportId: z.string().uuid(),
  message: z.string().min(1).max(4000),
  sessionId: z.string().uuid().optional(),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";
  const limit = rateLimit(getRateLimitKey(ip, "chat"), 30, 60_000);
  if (!limit.success) {
    return Response.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = messageSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const { reportId, message, sessionId } = parsed.data;
  const reportRepo = new ReportRepository(supabase);
  const report = await reportRepo.getById(user.id, reportId);
  if (!report) return Response.json({ error: "Report not found" }, { status: 404 });

  let activeSessionId = sessionId;
  if (!activeSessionId) {
    const { data: session } = await supabase
      .from("chat_sessions")
      .insert({ user_id: user.id, report_id: reportId, title: report.title })
      .select()
      .single();
    activeSessionId = session?.id;
  }

  await supabase.from("chat_messages").insert({
    session_id: activeSessionId!,
    user_id: user.id,
    role: "user",
    content: message,
  });

  const { data: history } = await supabase
    .from("chat_messages")
    .select("role, content")
    .eq("session_id", activeSessionId!)
    .order("created_at", { ascending: true })
    .limit(20);

  const reply = await chatAboutReport(
    report,
    report.report_metrics ?? [],
    (history ?? [])
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
  );

  await supabase.from("chat_messages").insert({
    session_id: activeSessionId!,
    user_id: user.id,
    role: "assistant",
    content: reply,
  });

  return Response.json({ reply, sessionId: activeSessionId });
}
