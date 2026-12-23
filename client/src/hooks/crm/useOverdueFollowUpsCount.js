import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchOverdueFollowUpsCount } from "@/services/crm/leadCountsService";

// The number on the CRM and the Dashboard links: the member's own follow-ups that are past due.
// The badge is only a hint, so a failed count shows no error and keeps the last number
export function useOverdueFollowUpsCount() {
  const { teamMemberId } = useAuth();
  const enabled = usePermissions().can("crm.read") && Boolean(teamMemberId);
  const { pathname } = useLocation();

  // Count them using the leads API
  const { data, refetch } = useQuery({
    queryKey: QUERY_KEYS.OVERDUE_FOLLOW_UPS,
    queryFn: fetchOverdueFollowUpsCount,
    enabled,
  });

  // Count again on every page, and when the user comes back to the window
  useEffect(() => {
    if (!enabled) return;
    const countAgain = () => void refetch({ cancelRefetch: false });
    countAgain();
    window.addEventListener("focus", countAgain);
    return () => window.removeEventListener("focus", countAgain);
  }, [enabled, pathname, refetch]);

  return enabled ? (data ?? 0) : 0;
}
