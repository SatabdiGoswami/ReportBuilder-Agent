import type { SupabaseClient } from "@supabase/supabase-js";

import type { Client, Database } from "@/types/database";

export type ClientInsert = Database["public"]["Tables"]["clients"]["Insert"];
export type ClientUpdate = Database["public"]["Tables"]["clients"]["Update"];

export class ClientRepository {
  constructor(private supabase: SupabaseClient<Database>) {}

  async list(userId: string): Promise<Client[]> {
    const { data, error } = await this.supabase
      .from("clients")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data ?? [];
  }

  async getById(userId: string, id: string): Promise<Client | null> {
    const { data, error } = await this.supabase
      .from("clients")
      .select("*")
      .eq("user_id", userId)
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async create(userId: string, input: Omit<ClientInsert, "user_id">): Promise<Client> {
    const { data, error } = await this.supabase
      .from("clients")
      .insert({ ...input, user_id: userId })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async update(userId: string, id: string, input: ClientUpdate): Promise<Client> {
    const { data, error } = await this.supabase
      .from("clients")
      .update(input)
      .eq("user_id", userId)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async delete(userId: string, id: string): Promise<void> {
    const { error } = await this.supabase
      .from("clients")
      .delete()
      .eq("user_id", userId)
      .eq("id", id);

    if (error) throw error;
  }

  async search(userId: string, query: string, limit = 10): Promise<Client[]> {
    const { data, error } = await this.supabase
      .from("clients")
      .select("*")
      .eq("user_id", userId)
      .or(`name.ilike.%${query}%,business_name.ilike.%${query}%`)
      .limit(limit);

    if (error) throw error;
    return data ?? [];
  }

  async count(userId: string): Promise<number> {
    const { count, error } = await this.supabase
      .from("clients")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    if (error) throw error;
    return count ?? 0;
  }
}
