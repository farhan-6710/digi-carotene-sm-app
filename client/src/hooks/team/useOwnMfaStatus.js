import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchUser } from "@/services/auth/authService";

/** Current user's 2FA status. Other users' factors are only visible in the Supabase dashboard. */
export function useOwnMfaStatus() {
  const userQuery = useQuery({ queryKey: QUERY_KEYS.USER, queryFn: fetchUser });
  return {
    mfaEnabled: userQuery.data?.has_mfa ?? false,
    isLoading: userQuery.isPending,
    error: userQuery.isLoadingError ? userQuery.error.message : null,
    reload: userQuery.refetch,
  };
}
