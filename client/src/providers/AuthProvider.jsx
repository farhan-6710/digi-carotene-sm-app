import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { getHomePathForProfile } from "@/constants/routes/authRoutes";
import { FOLLOW_UPS_PATH } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { normalizeTeamMemberRole } from "@/constants/team/teamMemberRoles";
import { forgetAccountData } from "@/lib/queryClient";
import { clearSession, getSession, onSessionChange } from "@/lib/session";
import { AuthContext } from "@/providers/authContext";
import { fetchProfile } from "@/services/account/accountService";
import { logout } from "@/services/auth/authService";
import { finishAuthLink, hasAuthLink } from "@/utils/auth/finishAuthLink";
import { hasClientPortalAccess, hasTeamPortalAccess, isPendingAccess } from "@/utils/auth/profile";
import { isSalesRole } from "@/utils/shared/salesRoleAccess";

// Sign out on every device, then forget the login here, also when the server cannot be reached
async function signOut() {
  try {
    await logout();
  } catch (error) {
    console.error("The server could not end the login:", error);
  }
  clearSession();
}

// Keeps who is signed in and what they may open, for the whole app. Read it with useAuth
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSession()?.user ?? null);
  const [isOpeningLink, setIsOpeningLink] = useState(hasAuthLink);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const [linkError, setLinkError] = useState(null);
  const signedInUserId = useRef(user?.id ?? null);

  const clearPasswordRecovery = useCallback(() => setIsPasswordRecovery(false), []);

  // Load the profile, and again when the user returns to the tab: their access may have changed
  const profileQuery = useQuery({
    queryKey: QUERY_KEYS.PROFILE,
    queryFn: fetchProfile,
    enabled: Boolean(user),
    refetchOnWindowFocus: true,
  });

  // Follow the saved session: this tab or another one signed in, signed out or changed the user
  const followSession = useCallback(() => {
    const nextUser = getSession()?.user ?? null;
    const nextUserId = nextUser?.id ?? null;
    if (nextUserId !== signedInUserId.current) {
      forgetAccountData();
      signedInUserId.current = nextUserId;
    }
    if (nextUser) setLinkError(null);
    else setIsPasswordRecovery(false);
    setUser(nextUser);
  }, []);

  // Finish a sign-in link if the app was opened with one, then follow the saved session
  useEffect(() => {
    void finishAuthLink().then(({ isRecovery, error }) => {
      setLinkError(error?.message ?? null);
      setIsPasswordRecovery(isRecovery);
      followSession();
      setIsOpeningLink(false);
    });
    return onSessionChange(followSession);
  }, [followSession]);

  const profile = (user && profileQuery.data) || null;
  const teamRole = normalizeTeamMemberRole(profile?.team_role);
  const loading = isOpeningLink || (Boolean(user) && profileQuery.isPending);
  const hasProfileError = Boolean(user) && profileQuery.isLoadingError;
  const refreshProfile = profileQuery.refetch;

  const value = useMemo(
    () => ({
      user,
      profile,
      role: profile?.role ?? null,
      teamRole,
      access: profile?.access ?? null,
      clientId: profile?.client_id ?? null,
      teamMemberId: profile?.team_member_id ?? null,
      isTeam: hasTeamPortalAccess(profile),
      isClient: hasClientPortalAccess(profile),
      isPending: isPendingAccess(profile),
      homePath: isSalesRole(teamRole) ? FOLLOW_UPS_PATH : getHomePathForProfile(profile),
      loading,
      isOpeningLink,
      hasProfileError,
      isPasswordRecovery,
      linkError,
      clearPasswordRecovery,
      refreshProfile,
      signOut,
    }),
    [
      user, profile, teamRole, loading, isOpeningLink, hasProfileError,
      isPasswordRecovery, linkError, clearPasswordRecovery, refreshProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
