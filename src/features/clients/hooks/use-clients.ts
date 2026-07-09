"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiGet, apiPost, apiPatch, apiDelete } from "@/lib/api/fetch";
import type { Client } from "@/types/database";

export function useClients() {
  return useQuery({
    queryKey: ["clients"],
    queryFn: () => apiGet<{ clients: Client[] }>("/api/clients").then((r) => r.clients),
  });
}

export function useCreateClient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      name: string;
      businessName: string;
      industry?: string;
      brandColor?: string;
      notes?: string;
    }) => apiPost<{ client: Client }>("/api/clients", input).then((r) => r.client),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["clients"] }),
  });
}

export function useUpdateClient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: string; name?: string; businessName?: string; industry?: string; brandColor?: string; notes?: string }) =>
      apiPatch<{ client: Client }>(`/api/clients/${id}`, input).then((r) => r.client),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["clients"] }),
  });
}

export function useDeleteClient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/api/clients/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["clients"] }),
  });
}
