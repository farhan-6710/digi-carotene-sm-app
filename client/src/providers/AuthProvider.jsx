import { useMemo } from "react";

import { getHomePathForProfile } from "@/constants/routes/authRoutes";
import { TODAY_PATH } from "@/constants/routes/crmRoutes";
import { AuthContext } from "@/providers/authContext";
import {
  hasClientPortalAccess,
  hasTeamPortalAccess,
  isPendingAccess,
} from "@/utils/auth/profile";
import { useAuthSession } from "@/hooks/auth/useAuthSession";
import {
  signInWithEmail,
  signInWithOAuthProvider,
} from "@/services/auth/authService";
import { signUpWithEmail } from "@/services/auth/authPasswordService";
import { isSalesRole } from "@/utils/shared/salesRoleAccess";

export function AuthProvider({ children }) {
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

  const value = useMemo(() => {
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
