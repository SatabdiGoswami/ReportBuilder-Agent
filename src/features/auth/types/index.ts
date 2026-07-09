import type { User } from "@supabase/supabase-js";

import type { Profile } from "@/types/database";

export type AuthUser = User;

export type AuthState = {
  user: AuthUser | null;
  profile: Profile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
};

export type AuthContextValue = AuthState & {
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
};
