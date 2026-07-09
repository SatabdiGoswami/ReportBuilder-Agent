"use client";

import { useEffect, useState } from "react";
import { m } from "framer-motion";
import { UserPlus } from "lucide-react";

import { PageHeader } from "@/components/common";
import { Button, Input, Skeleton } from "@/components/ui";
import { apiGet, apiPost } from "@/lib/api/fetch";
import type { WorkspaceRole } from "@/types/database";

type WorkspaceRow = {
  role: WorkspaceRole;
  workspaces: { id: string; name: string; slug: string };
};

export function TeamPageContent() {
  const [workspaces, setWorkspaces] = useState<WorkspaceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");

  useEffect(() => {
    apiGet<{ workspaces: WorkspaceRow[] }>("/api/teams")
      .then((r) => setWorkspaces(r.workspaces))
      .finally(() => setLoading(false));
  }, []);

  async function createWorkspace() {
    if (!workspaceName.trim()) return;
    await apiPost("/api/teams", {
      action: "create",
      name: workspaceName,
      slug: workspaceName.toLowerCase().replace(/\s+/g, "-"),
    });
    const r = await apiGet<{ workspaces: WorkspaceRow[] }>("/api/teams");
    setWorkspaces(r.workspaces);
    setWorkspaceName("");
  }

  async function invite(workspaceId: string) {
    if (!inviteEmail.trim()) return;
    await apiPost("/api/teams", {
      action: "invite",
      workspaceId,
      email: inviteEmail,
      role: "editor",
    });
    setInviteEmail("");
  }

  if (loading) return <Skeleton className="h-64 rounded-2xl" />;

  return (
    <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <PageHeader
        title="Team"
        description="Invite members and manage workspace roles. Requires Pro or Agency plan."
      />

      <div className="glass-panel max-w-xl space-y-4 rounded-2xl p-6">
        <h3 className="font-semibold">Create workspace</h3>
        <div className="flex gap-2">
          <Input
            placeholder="Workspace name"
            value={workspaceName}
            onChange={(e) => setWorkspaceName(e.target.value)}
          />
          <Button onClick={() => void createWorkspace()}>Create</Button>
        </div>
      </div>

      {workspaces.map((w) => (
        <div key={w.workspaces.id} className="glass-panel rounded-2xl p-6">
          <h3 className="text-lg font-semibold">{w.workspaces.name}</h3>
          <p className="text-sm text-muted-foreground">Your role: {w.role}</p>
          {(w.role === "owner" || w.role === "admin") && (
            <div className="mt-4 flex gap-2">
              <Input
                placeholder="colleague@company.com"
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
              <Button onClick={() => void invite(w.workspaces.id)}>
                <UserPlus className="mr-2 h-4 w-4" />
                Invite
              </Button>
            </div>
          )}
        </div>
      ))}
    </m.div>
  );
}
