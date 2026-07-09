import type { SupabaseClient } from "@supabase/supabase-js";

import { canInviteTeam } from "@/lib/billing/plans";
import type { Database, WorkspaceRole, PlanType } from "@/types/database";
import { SubscriptionRepository } from "@/repositories/shared.repositories";

const ROLE_PERMISSIONS: Record<WorkspaceRole, string[]> = {
  owner: ["*"],
  admin: ["invite", "remove", "edit_settings", "create_report", "view"],
  editor: ["create_report", "edit_report", "view"],
  viewer: ["view"],
};

export class WorkspaceRepository {
  constructor(private supabase: SupabaseClient<Database>) {}

  async getUserWorkspaces(userId: string) {
    const { data, error } = await this.supabase
      .from("workspace_members")
      .select("*, workspaces(*)")
      .eq("user_id", userId);
    if (error) throw error;
    return data ?? [];
  }

  async createWorkspace(userId: string, name: string, slug: string) {
    const subRepo = new SubscriptionRepository(this.supabase);
    const sub = await subRepo.getByUserId(userId);
    if (!sub || !canInviteTeam(sub.plan as PlanType)) {
      throw new Error("Team workspaces require Pro or Agency plan");
    }

    const { data: workspace, error } = await this.supabase
      .from("workspaces")
      .insert({ owner_id: userId, name, slug })
      .select()
      .single();
    if (error) throw error;

    await this.supabase.from("workspace_members").insert({
      workspace_id: workspace.id,
      user_id: userId,
      role: "owner",
    });

    return workspace;
  }

  async inviteMember(
    workspaceId: string,
    invitedBy: string,
    email: string,
    role: WorkspaceRole,
  ) {
    const { data, error } = await this.supabase
      .from("workspace_invitations")
      .insert({ workspace_id: workspaceId, email, role, invited_by: invitedBy })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async acceptInvitation(token: string, userId: string) {
    const { data: invite, error } = await this.supabase
      .from("workspace_invitations")
      .select("*")
      .eq("token", token)
      .is("accepted_at", null)
      .gt("expires_at", new Date().toISOString())
      .single();
    if (error || !invite) throw new Error("Invalid or expired invitation");

    await this.supabase.from("workspace_members").insert({
      workspace_id: invite.workspace_id,
      user_id: userId,
      role: invite.role,
    });

    await this.supabase
      .from("workspace_invitations")
      .update({ accepted_at: new Date().toISOString() })
      .eq("id", invite.id);

    return invite;
  }

  async listMembers(workspaceId: string) {
    const { data, error } = await this.supabase
      .from("workspace_members")
      .select("*, profiles(name, email, avatar_url)")
      .eq("workspace_id", workspaceId);
    if (error) throw error;
    return data ?? [];
  }

  async updateMemberRole(workspaceId: string, memberId: string, role: WorkspaceRole) {
    const { data, error } = await this.supabase
      .from("workspace_members")
      .update({ role })
      .eq("id", memberId)
      .eq("workspace_id", workspaceId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  hasPermission(role: WorkspaceRole, permission: string): boolean {
    const perms = ROLE_PERMISSIONS[role];
    return perms.includes("*") || perms.includes(permission);
  }
}

export class WhiteLabelRepository {
  constructor(private supabase: SupabaseClient<Database>) {}

  async getByUserId(userId: string) {
    const { data, error } = await this.supabase
      .from("white_label_settings")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  async upsert(userId: string, input: Partial<Database["public"]["Tables"]["white_label_settings"]["Update"]>) {
    const { data, error } = await this.supabase
      .from("white_label_settings")
      .upsert({ user_id: userId, ...input }, { onConflict: "user_id" })
      .select()
      .single();
    if (error) throw error;
    return data;
  }
}
