import { createServerSupabaseClient } from "@/services/supabase/server";
import { NotificationService } from "@/services/audit";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const service = new NotificationService(supabase);
  const [notifications, unreadCount] = await Promise.all([
    service.list(user.id),
    service.unreadCount(user.id),
  ]);

  return Response.json({ notifications, unreadCount });
}

export async function PATCH(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const service = new NotificationService(supabase);

  if (body.markAllRead) {
    await service.markAllRead(user.id);
    return Response.json({ success: true });
  }

  if (body.notificationId) {
    await service.markRead(user.id, body.notificationId);
    return Response.json({ success: true });
  }

  return Response.json({ error: "Invalid request" }, { status: 400 });
}
