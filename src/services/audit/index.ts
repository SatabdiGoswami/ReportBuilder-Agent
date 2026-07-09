import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

export type AuditAction =
  | "login"
  | "logout"
  | "report.generate"
  | "report.delete"
  | "report.export"
  | "billing.update"
  | "team.invite"
  | "team.remove"
  | "team.role_change"
  | "settings.update";

export class AuditService {
  constructor(private supabase: SupabaseClient<Database>) {}

  async log(params: {
    userId?: string;
    action: AuditAction;
    resourceType?: string;
    resourceId?: string;
    ipAddress?: string;
    userAgent?: string;
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    const { error } = await this.supabase.from("audit_logs").insert({
      user_id: params.userId ?? null,
      action: params.action,
      resource_type: params.resourceType ?? null,
      resource_id: params.resourceId ?? null,
      ip_address: params.ipAddress ?? null,
      user_agent: params.userAgent ?? null,
      metadata: params.metadata ?? {},
    });
    if (error) console.error("[audit] Failed to log:", error.message);
  }

  async list(userId: string, limit = 50) {
    const { data, error } = await this.supabase
      .from("audit_logs")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data ?? [];
  }
}

export class NotificationService {
  constructor(private supabase: SupabaseClient<Database>) {}

  async create(params: {
    userId: string;
    type: string;
    title: string;
    body?: string;
    link?: string;
    metadata?: Record<string, unknown>;
  }) {
    const { data, error } = await this.supabase
      .from("notifications")
      .insert({
        user_id: params.userId,
        type: params.type,
        title: params.title,
        body: params.body ?? null,
        link: params.link ?? null,
        metadata: params.metadata ?? {},
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async list(userId: string, limit = 20) {
    const { data, error } = await this.supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data ?? [];
  }

  async unreadCount(userId: string): Promise<number> {
    const { count, error } = await this.supabase
      .from("notifications")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .is("read_at", null);
    if (error) throw error;
    return count ?? 0;
  }

  async markRead(userId: string, notificationId: string) {
    const { error } = await this.supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("id", notificationId)
      .eq("user_id", userId);
    if (error) throw error;
  }

  async markAllRead(userId: string) {
    const { error } = await this.supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("user_id", userId)
      .is("read_at", null);
    if (error) throw error;
  }
}
