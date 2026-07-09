import { NextResponse } from "next/server";

import { createServerSupabaseClient } from "@/services/supabase/server";
import { exchangeGoogleCode } from "@/services/google/oauth.service";
import { env } from "@/lib/config/env";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  if (error) {
    return NextResponse.redirect(`${env.NEXT_PUBLIC_APP_URL}/settings?google=error`);
  }

  if (!code || !state) {
    return NextResponse.redirect(`${env.NEXT_PUBLIC_APP_URL}/settings?google=missing`);
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(state, "base64url").toString(),
    ) as { userId: string };

    const tokens = await exchangeGoogleCode(code);

    const supabase = await createServerSupabaseClient();
    await supabase.from("google_connections").upsert(
      {
        user_id: decoded.userId,
        access_token_encrypted: tokens.access_token,
        refresh_token_encrypted: tokens.refresh_token ?? null,
        token_expires_at: tokens.expires_at,
        scopes: ["spreadsheets.readonly"],
      },
      { onConflict: "user_id" },
    );

    return NextResponse.redirect(
      `${env.NEXT_PUBLIC_APP_URL}/settings?google=connected`,
    );
  } catch {
    return NextResponse.redirect(`${env.NEXT_PUBLIC_APP_URL}/settings?google=error`);
  }
}

