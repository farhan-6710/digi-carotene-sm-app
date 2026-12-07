import { useEffect } from "react";

import { TEAM_NEEDS_ATTENTION_LIMIT } from "@/features/team-dashboard/constants/teamDashboardPosts";
import type { TeamNeedsAttentionItem } from "@/features/team-dashboard/types/types";
import { fetchTeamNeedsAttentionItems } from "@/services/dashboard/teamNeedsAttentionService";

/**
 * Needs Attention can look stale after a task is deleted elsewhere (other tab, back-navigation).
 * Refetch it when the page is shown or focused again. Failures keep the last good list.
 */
export function useNeedsAttentionRefresh(
  teamMemberId: string | null,
  onItems: (items: TeamNeedsAttentionItem[]) => void,
) {
  useEffect(() => {
    if (!teamMemberId) return;

    const refresh = () => {
      void fetchTeamNeedsAttentionItems(teamMemberId)
        .then((items) => onItems(items.slice(0, TEAM_NEEDS_ATTENTION_LIMIT)))
        .catch(() => undefined);
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };

    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", refresh);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", refresh);
    };
  }, [onItems, teamMemberId]);
}
