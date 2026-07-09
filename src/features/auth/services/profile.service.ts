import type { SupabaseClient } from "@supabase/supabase-js";

import type { Profile } from "@/types/database";
import type { Database } from "@/types/database";

type Supabase = SupabaseClient<Database>;

export async function getProfileByUserId(
  supabase: Supabase,
  userId: string,
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}

export async function upsertProfile(
  supabase: Supabase,
  params: { id: string; name: string; email: string },
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: params.id,
        name: params.name,
        email: params.email,
      },
      { onConflict: "id" },
    )
    .select()
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}
