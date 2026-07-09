import type { SupabaseClient } from "@supabase/supabase-js";

import { emailService } from "@/services/email";
import { env } from "@/lib/config/env";
import type { Database, ScheduledReport } from "@/types/database";

function nextRunDate(frequency: string, from = new Date()): Date {
  const d = new Date(from);
  if (frequency === "daily") d.setDate(d.getDate() + 1);
  else if (frequency === "weekly") d.setDate(d.getDate() + 7);
  else d.setMonth(d.getMonth() + 1);
  return d;
}

export async function runDueSchedules(supabase: SupabaseClient<Database>) {
  const now = new Date().toISOString();
  const { data: due } = await supabase
    .from("scheduled_reports")
    .select("*")
    .eq("is_paused", false)
    .lte("next_run_at", now);

  for (const schedule of (due ?? []) as ScheduledReport[]) {
    const nextRun = nextRunDate(schedule.frequency);
    await supabase
      .from("scheduled_reports")
      .update({ last_run_at: now, next_run_at: nextRun.toISOString() })
      .eq("id", schedule.id);

    const { data: profile } = await supabase
      .from("profiles")
      .select("email")
      .eq("id", schedule.user_id)
      .single();

    if (profile?.email) {
      await emailService.sendReportReady(
        profile.email,
        schedule.title,
        `${env.NEXT_PUBLIC_APP_URL}/history`,
        schedule.frequency,
      );
    }
  }

  return { processed: due?.length ?? 0 };
}
