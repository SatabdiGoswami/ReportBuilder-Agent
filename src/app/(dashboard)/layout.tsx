import { redirect } from "next/navigation";

import { DashboardLayout } from "@/features/dashboard";
import { AUTH_ROUTES } from "@/features/auth/utils/routes";
import { getProfileByUserId } from "@/features/auth/services/profile.service";
import { createServerSupabaseClient } from "@/services/supabase/server";
import { hasSupabaseConfig } from "@/lib/config/env";

export default async function DashboardGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (hasSupabaseConfig()) {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect(AUTH_ROUTES.login);
    }

    await getProfileByUserId(supabase, user.id);
  }

  return <DashboardLayout>{children}</DashboardLayout>;
}
