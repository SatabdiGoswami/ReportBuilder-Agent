import { createServiceSupabaseClient } from "@/services/supabase/client";
import { env } from "@/lib/config/env";
import { runDueSchedules } from "@/services/schedules/run-due-schedules";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (!env.CRON_SECRET || authHeader !== `Bearer ${env.CRON_SECRET}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = createServiceSupabaseClient();
    const result = await runDueSchedules(supabase);

    const { data: expired } = await supabase
      .from("subscriptions")
      .select("user_id")
      .lt("period_end", new Date().toISOString());

    for (const sub of expired ?? []) {
      await supabase.rpc("reset_subscription_usage", { p_user_id: sub.user_id });
    }

    return Response.json({ ...result, usageResets: expired?.length ?? 0 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Cron failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
