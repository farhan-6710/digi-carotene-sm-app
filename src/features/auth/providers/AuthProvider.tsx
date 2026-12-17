import { useMemo, type ReactNode } from "react";

import { getHomePathForProfile } from "@/features/auth/constants/routes";
import { TODAY_PATH } from "@/features/crm/constants/routes";
import {
  AuthContext,
  type AuthContextValue,
} from "@/features/auth/providers/authContext";
import {
  hasClientPortalAccess,
  hasTeamPortalAccess,
  isPendingAccess,
} from "@/features/auth/types/profile";
import { useAuthSession } from "@/features/auth/hooks/useAuthSession";
import {
  signInWithEmail,
  signInWithOAuthProvider,
} from "@/services/auth/authService";
import { signUpWithEmail } from "@/services/auth/authPasswordService";
import { isSalesRole } from "@/shared/utils/salesRoleAccess";

export function AuthProvider({ children }: { children: ReactNode }) {
  const {
    user,
    profile,
    teamRole,
    loading,
    isPasswordRecovery,
    clearPasswordRecovery,
    refreshProfile,
    handleSignOut,
  } = useAuthSession();

  const value = useMemo<AuthContextValue>(() => {
    return {
      user,
      profile,
      role: profile?.role ?? null,
      teamRole,
      clientId: profile?.client_id ?? null,
      teamMemberId: profile?.team_member_id ?? null,
      isTeam: hasTeamPortalAccess(profile),
      isClient: hasClientPortalAccess(profile),
      isPending: isPendingAccess(profile),
      homePath: isSalesRole(teamRole) ? TODAY_PATH : getHomePathForProfile(profile),
      loading,
      isPasswordRecovery,
      clearPasswordRecovery,
      refreshProfile,
      signInWithEmail,
      signUpWithEmail,
      signInWithOAuthProvider: (provider, options) =>
        signInWithOAuthProvider(provider, options?.isSignup ?? false),
      signOut: handleSignOut,
    };
  }, [
    user,
    profile,
    teamRole,
    loading,
    isPasswordRecovery,
    clearPasswordRecovery,
    refreshProfile,
    handleSignOut,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
