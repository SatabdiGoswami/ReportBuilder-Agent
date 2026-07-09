import { createServerSupabaseClient } from "@/services/supabase/server";
import { AuditService } from "@/services/audit";

export async function GET(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") ?? 50);

  const audit = new AuditService(supabase);
  const logs = await audit.list(user.id, limit);
  return Response.json({ logs });
}

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const audit = new AuditService(supabase);
  await audit.log({
    userId: user.id,
    action: body.action,
    resourceType: body.resourceType,
    resourceId: body.resourceId,
    ipAddress: request.headers.get("x-forwarded-for") ?? undefined,
    userAgent: request.headers.get("user-agent") ?? undefined,
    metadata: body.metadata,
  });

  return Response.json({ success: true });
}
