import { useEffect, useState } from "react";
import { useLocation } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { fetchMyOverdueFollowUpCount } from "@/services/crm/crmCountsService";
import { usePermissions } from "@/shared/hooks/usePermissions";

/** Overdue follow-ups for the CRM Today badge. Refreshes on navigation and when the tab regains focus. */
export function useMyDayOverdueCount(): number {
  const { teamMemberId } = useAuth();
  const enabled = usePermissions().can("crm.read") && teamMemberId !== null;
  const { pathname } = useLocation();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!enabled || !teamMemberId) return;
    let active = true;

    const refresh = () => {
      fetchMyOverdueFollowUpCount(teamMemberId)
        .then((next) => {
          if (active) setCount(next);
        })
        .catch(() => {
          // A badge is a hint — keep the last value instead of surfacing an error.
        });
    };

    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.removeEventListener("focus", refresh);
    };
  }, [enabled, teamMemberId, pathname]);

  return enabled ? count : 0;
}
