import { createServerSupabaseClient } from "@/services/supabase/server";
import { env, hasGoogleOAuthConfig } from "@/lib/config/env";

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const SCOPES = [
  "https://www.googleapis.com/auth/spreadsheets.readonly",
  "https://www.googleapis.com/auth/userinfo.email",
].join(" ");

export async function GET(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");

  if (action === "connect") {
    if (!hasGoogleOAuthConfig()) {
      return Response.json({ error: "Google OAuth not configured" }, { status: 503 });
    }
    const state = Buffer.from(JSON.stringify({ userId: user.id })).toString("base64url");
    const url = new URL(GOOGLE_AUTH_URL);
    url.searchParams.set("client_id", env.GOOGLE_CLIENT_ID!);
    url.searchParams.set("redirect_uri", env.GOOGLE_REDIRECT_URI!);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", SCOPES);
    url.searchParams.set("access_type", "offline");
    url.searchParams.set("prompt", "consent");
    url.searchParams.set("state", state);
    return Response.json({ url: url.toString() });
  }

  const { data: connection } = await supabase
    .from("google_connections")
    .select("id, google_email, scopes, created_at")
    .eq("user_id", user.id)
    .maybeSingle();

  return Response.json({ connection, configured: hasGoogleOAuthConfig() });
}

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();

  if (body.action === "disconnect") {
    await supabase.from("google_connections").delete().eq("user_id", user.id);
    return Response.json({ success: true });
  }

  return Response.json({ error: "Unknown action" }, { status: 400 });
}
