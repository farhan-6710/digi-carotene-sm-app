import { useCallback } from "react";

import { fetchOwnMfaEnabled } from "@/services/auth/authService";
import { useFetch } from "@/shared/hooks/useFetch";

/** Current user's 2FA status. Other users' factors are only visible in the Supabase dashboard. */
export function useOwnMfaStatus() {
  const load = useCallback(() => fetchOwnMfaEnabled(), []);
  const { data: mfaEnabled, isLoading, error, reload } = useFetch<boolean>(load, false);
  return { mfaEnabled, isLoading, error, reload };
}
