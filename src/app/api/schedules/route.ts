import { createServerSupabaseClient } from "@/services/supabase/server";

function nextRunDate(frequency: string, from = new Date()): Date {
  const d = new Date(from);
  if (frequency === "daily") d.setDate(d.getDate() + 1);
  else if (frequency === "weekly") d.setDate(d.getDate() + 7);
  else d.setMonth(d.getMonth() + 1);
  return d;
}

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { data } = await supabase
    .from("scheduled_reports")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return Response.json({ schedules: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();

  if (body.action === "pause" || body.action === "resume") {
    const { data, error } = await supabase
      .from("scheduled_reports")
      .update({ is_paused: body.action === "pause" })
      .eq("id", body.id)
      .eq("user_id", user.id)
      .select()
      .single();
    if (error) return Response.json({ error: error.message }, { status: 400 });
    return Response.json({ schedule: data });
  }

  const nextRun = nextRunDate(body.frequency);
  const { data, error } = await supabase
    .from("scheduled_reports")
    .insert({
      user_id: user.id,
      title: body.title,
      frequency: body.frequency,
      client_id: body.clientId ?? null,
      template_slug: body.templateSlug ?? null,
      report_type: body.reportType ?? "marketing",
      tone: body.tone ?? "professional",
      next_run_at: nextRun.toISOString(),
      google_sheet_id: body.googleSheetId ?? null,
      google_sheet_range: body.googleSheetRange ?? null,
    })
    .select()
    .single();

  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json({ schedule: data }, { status: 201 });
}

export async function DELETE(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return Response.json({ error: "id required" }, { status: 400 });

  await supabase.from("scheduled_reports").delete().eq("id", id).eq("user_id", user.id);
  return Response.json({ success: true });
}
