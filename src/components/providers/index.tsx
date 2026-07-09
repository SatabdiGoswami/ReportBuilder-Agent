"use client";

import { LazyMotion, domAnimation } from "framer-motion";
import type { User } from "@supabase/supabase-js";

import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryProvider } from "@/components/providers/query-provider";
import { AuthProvider } from "@/features/auth/context/auth-provider";
import type { Profile } from "@/types/database";

type AppProvidersProps = {
  children: React.ReactNode;
  initialUser?: User | null;
  initialProfile?: Profile | null;
};

export function AppProviders({
  children,
  initialUser = null,
  initialProfile = null,
}: AppProvidersProps) {
  return (
    <LazyMotion features={domAnimation} strict>
      <TooltipProvider delayDuration={200}>
        <QueryProvider>
          <AuthProvider
            initialUser={initialUser}
            initialProfile={initialProfile}
          >
            {children}
          </AuthProvider>
        </QueryProvider>
      </TooltipProvider>
    </LazyMotion>
  );
}
