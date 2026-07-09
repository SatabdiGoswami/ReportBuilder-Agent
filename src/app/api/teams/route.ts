import { createServerSupabaseClient } from "@/services/supabase/server";
import { WorkspaceRepository } from "@/repositories/workspace.repository";
import { emailService } from "@/services/email";
import { NotificationService } from "@/services/audit";
import { env } from "@/lib/config/env";
import type { WorkspaceRole } from "@/types/database";

export async function GET(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const workspaceId = searchParams.get("workspaceId");

  const repo = new WorkspaceRepository(supabase);

  if (workspaceId) {
    const members = await repo.listMembers(workspaceId);
    return Response.json({ members });
  }

  const workspaces = await repo.getUserWorkspaces(user.id);
  return Response.json({ workspaces });
}

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const repo = new WorkspaceRepository(supabase);
  const notifications = new NotificationService(supabase);

  try {
    if (body.action === "create") {
      const workspace = await repo.createWorkspace(
        user.id,
        body.name,
        body.slug ?? body.name.toLowerCase().replace(/\s+/g, "-"),
      );
      return Response.json({ workspace }, { status: 201 });
    }

    if (body.action === "invite") {
      const invite = await repo.inviteMember(
        body.workspaceId,
        user.id,
        body.email,
        body.role as WorkspaceRole,
      );
      const inviteUrl = `${env.NEXT_PUBLIC_APP_URL}/team/accept?token=${invite.token}`;
      await emailService.sendTeamInvitation(body.email, "Workspace", inviteUrl, body.role);
      await notifications.create({
        userId: user.id,
        type: "team.invitation_sent",
        title: "Invitation sent",
        body: `Invited ${body.email}`,
      });
      return Response.json({ invite });
    }

    if (body.action === "accept") {
      const invite = await repo.acceptInvitation(body.token, user.id);
      return Response.json({ invite });
    }

    if (body.action === "update_role") {
      const member = await repo.updateMemberRole(
        body.workspaceId,
        body.memberId,
        body.role as WorkspaceRole,
      );
      return Response.json({ member });
    }

    return Response.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Team error";
    return Response.json({ error: message }, { status: 400 });
  }
}
