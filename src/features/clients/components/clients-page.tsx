"use client";

import { useState } from "react";
import { m } from "framer-motion";
import { Building2, Pencil, Plus, Trash2 } from "lucide-react";

import { PageHeader } from "@/components/common";
import { Button, Input, Skeleton, Textarea } from "@/components/ui";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Client } from "@/types/database";

import {
  useClients,
  useCreateClient,
  useDeleteClient,
  useUpdateClient,
} from "../hooks/use-clients";

function ClientForm({
  initial,
  onSubmit,
  isLoading,
}: {
  initial?: Partial<Client>;
  onSubmit: (data: { name: string; businessName: string; industry?: string; notes?: string }) => void;
  isLoading?: boolean;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [businessName, setBusinessName] = useState(initial?.business_name ?? "");
  const [industry, setIndustry] = useState(initial?.industry ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ name, businessName, industry, notes });
      }}
    >
      <Input placeholder="Client name" value={name} onChange={(e) => setName(e.target.value)} required />
      <Input placeholder="Business name" value={businessName} onChange={(e) => setBusinessName(e.target.value)} required />
      <Input placeholder="Industry" value={industry} onChange={(e) => setIndustry(e.target.value)} />
      <Textarea placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? "Saving..." : "Save Client"}
      </Button>
    </form>
  );
}

export function ClientsPageContent() {
  const { data: clients, isLoading } = useClients();
  const createClient = useCreateClient();
  const updateClient = useUpdateClient();
  const deleteClient = useDeleteClient();
  const [editing, setEditing] = useState<Client | null>(null);

  return (
    <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <PageHeader
        title="Clients"
        description="Manage client workspaces and track report history per client."
        actions={
          <Dialog>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                New Client
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Client</DialogTitle>
              </DialogHeader>
              <ClientForm
                isLoading={createClient.isPending}
                onSubmit={(data) => {
                  createClient.mutate(data, { onSuccess: () => {} });
                }}
              />
            </DialogContent>
          </Dialog>
        }
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : clients?.length === 0 ? (
        <div className="glass-panel flex flex-col items-center justify-center rounded-2xl py-20 text-center">
          <Building2 className="mb-4 h-12 w-12 text-muted-foreground" />
          <h3 className="text-lg font-semibold">No clients yet</h3>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Create your first client workspace to organize reports by business.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clients?.map((client, i) => (
            <m.div
              key={client.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-panel rounded-2xl p-6"
            >
              <div className="flex items-start justify-between">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white"
                  style={{ backgroundColor: client.brand_color ?? "#6366f1" }}
                >
                  {client.name.charAt(0)}
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditing(client)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={() => deleteClient.mutate(client.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <h3 className="mt-4 font-semibold">{client.name}</h3>
              <p className="text-sm text-muted-foreground">{client.business_name}</p>
              {client.industry && (
                <p className="mt-1 text-xs text-muted-foreground">{client.industry}</p>
              )}
              <p className="mt-4 text-xs text-muted-foreground">
                {client.reports_count} report{client.reports_count === 1 ? "" : "s"}
              </p>
            </m.div>
          ))}
        </div>
      )}

      <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Client</DialogTitle>
          </DialogHeader>
          {editing && (
            <ClientForm
              initial={editing}
              isLoading={updateClient.isPending}
              onSubmit={(data) => {
                updateClient.mutate(
                  { id: editing.id, ...data },
                  { onSuccess: () => setEditing(null) },
                );
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </m.div>
  );
}
