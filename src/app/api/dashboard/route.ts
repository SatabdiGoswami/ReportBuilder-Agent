import { createServerSupabaseClient } from "@/services/supabase/server";
import {
  ClientRepository,
  ReportRepository,
  SubscriptionRepository,
  TemplateRepository,
} from "@/repositories";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const reportRepo = new ReportRepository(supabase);
  const clientRepo = new ClientRepository(supabase);
  const subRepo = new SubscriptionRepository(supabase);
  const templateRepo = new TemplateRepository(supabase);

  const [
    totalReports,
    reportsThisMonth,
    totalClients,
    recentReports,
    subscription,
    templates,
    byType,
    byMonth,
  ] = await Promise.all([
    reportRepo.count(user.id),
    reportRepo.countThisMonth(user.id),
    clientRepo.count(user.id),
    reportRepo.recent(user.id, 5),
    subRepo.getByUserId(user.id),
    templateRepo.list(user.id),
    reportRepo.analyticsByType(user.id),
    reportRepo.analyticsByMonth(user.id),
  ]);

  const mostUsedType = Object.entries(byType).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "generic";
  const mostUsedTemplate = templates.find((t) => t.report_type === mostUsedType)?.name ?? "Weekly Marketing";

  const activities = recentReports.map((r) => ({
    id: r.id,
    type: "report_generated" as const,
    title: r.title,
    description: `${r.client_name ?? "Client"} · ${r.report_type}`,
    timestamp: r.created_at,
  }));

  const latestReport = recentReports[0];

  return Response.json({
    kpis: {
      totalReports,
      reportsThisMonth,
      totalClients,
      hoursSaved: Math.round(totalReports * 2.5),
    },
    recentReports: recentReports.map((r) => ({
      id: r.id,
      client: r.client_name ?? "—",
      reportType: r.report_type,
      generatedAt: r.created_at,
      status: r.status,
    })),
    activities,
    usage: {
      currentPlan: subscription?.plan ?? "free",
      reportsRemaining: subscription
        ? Math.max(0, subscription.monthly_limit - subscription.reports_used)
        : 0,
      reportsLimit: subscription?.monthly_limit ?? 5,
      monthlyUsage: subscription?.reports_used ?? 0,
      monthlyLimit: subscription?.monthly_limit ?? 5,
    },
    analytics: { byType, byMonth, mostUsedTemplate },
    reportPreview: latestReport
      ? {
          executiveSummary: latestReport.executive_summary ?? "",
          keyMetrics: [],
          recommendations: (latestReport.recommendations as string[])?.slice(0, 3) ?? [],
        }
      : null,
  });
}
