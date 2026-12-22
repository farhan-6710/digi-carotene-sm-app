import { useMemo } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { filterLeads } from "@/utils/crm/leadListFilterUtils";
import { sortLeads } from "@/utils/crm/leadListSortUtils";

// The leads that match the filters, in the chosen order. For the list and the board
export function useMatchingLeads(leads, filters) {
  const { teamMemberId } = useAuth();
  const { stages } = useCrmConfig();

  return useMemo(() => {
    const stageOrder = stages.map((stage) => stage.key);
    return sortLeads(filterLeads(leads, filters, teamMemberId), filters.sort, filters.dir, stageOrder);
  }, [leads, filters, teamMemberId, stages]);
}
