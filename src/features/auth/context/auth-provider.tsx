"use client";

import type { User } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import { hasSupabaseConfig } from "@/lib/config/env";
import { getBrowserSupabaseClient } from "@/services/supabase/client";
import type { Profile } from "@/types/database";

import { signOutAction } from "../actions/auth.actions";
import { getProfileByUserId } from "../services/profile.service";
import type { AuthContextValue } from "../types";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type AuthProviderProps = {
  children: React.ReactNode;
  initialUser?: User | null;
  initialProfile?: Profile | null;
};

export function AuthProvider({
  children,
  initialUser = null,
  initialProfile = null,
}: AuthProviderProps) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(initialUser);
  const [profile, setProfile] = useState<Profile | null>(initialProfile);
  const [isLoading, setIsLoading] = useState(!initialUser);

  const loadProfile = useCallback(async (userId: string) => {
    try {
      const supabase = getBrowserSupabaseClient();
      const profileData = await getProfileByUserId(supabase, userId);
      setProfile(profileData);
    } catch {
      setProfile(null);
    }
  }, []);

  const refreshSession = useCallback(async () => {
    if (!hasSupabaseConfig()) {
      setIsLoading(false);
      return;
    }

    try {
      const supabase = getBrowserSupabaseClient();
      const {
        data: { user: sessionUser },
      } = await supabase.auth.getUser();

      setUser(sessionUser);

      if (sessionUser) {
        await loadProfile(sessionUser.id);
      } else {
        setProfile(null);
      }
    } catch {
      setUser(null);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  }, [loadProfile]);

  useEffect(() => {
    if (!hasSupabaseConfig()) {
      setIsLoading(false);
      return;
    }

    if (!initialUser) {
      void refreshSession();
    } else {
      setIsLoading(false);
    }

    const supabase = getBrowserSupabaseClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      const sessionUser = session?.user ?? null;
      setUser(sessionUser);

      if (sessionUser) {
        await loadProfile(sessionUser.id);
      } else {
        setProfile(null);
      }

      if (event === "SIGNED_OUT") {
        router.refresh();
      }

      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [initialUser, loadProfile, refreshSession, router]);

  const signOut = useCallback(async () => {
    setIsLoading(true);
    await signOutAction();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      isLoading,
      isAuthenticated: Boolean(user),
      signOut,
      refreshSession,
    }),
    [user, profile, isLoading, signOut, refreshSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
