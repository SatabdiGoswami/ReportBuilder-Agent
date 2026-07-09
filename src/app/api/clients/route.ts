import { createServerSupabaseClient } from "@/services/supabase/server";
import { ClientRepository } from "@/repositories/client.repository";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const repo = new ClientRepository(supabase);
  const clients = await repo.list(user.id);
  return Response.json({ clients });
}

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const repo = new ClientRepository(supabase);
  const client = await repo.create(user.id, {
    name: body.name,
    business_name: body.businessName,
    industry: body.industry ?? null,
    brand_color: body.brandColor ?? "#6366f1",
    logo_url: body.logoUrl ?? null,
    notes: body.notes ?? null,
  });

  return Response.json({ client }, { status: 201 });
}
