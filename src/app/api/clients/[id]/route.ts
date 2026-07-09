import { createServerSupabaseClient } from "@/services/supabase/server";
import { ClientRepository } from "@/repositories/client.repository";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const repo = new ClientRepository(supabase);
  const client = await repo.getById(user.id, id);
  if (!client) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ client });
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const repo = new ClientRepository(supabase);
  const client = await repo.update(user.id, id, {
    name: body.name,
    business_name: body.businessName,
    industry: body.industry,
    brand_color: body.brandColor,
    logo_url: body.logoUrl,
    notes: body.notes,
  });

  return Response.json({ client });
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const repo = new ClientRepository(supabase);
  await repo.delete(user.id, id);
  return Response.json({ success: true });
}
