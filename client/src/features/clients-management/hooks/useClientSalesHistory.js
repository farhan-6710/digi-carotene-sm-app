import { useCallback } from "react";

import { fetchLeadNotes } from "@/services/crm/leadNotesService";
import { fetchLeadStageHistory } from "@/services/crm/leadsService";
import { useFetch } from "@/shared/hooks/useFetch";

const EMPTY = { stages: [], notes: [] };

/** Read-only stage history + notes of the lead a client was converted from. */
export function useClientSalesHistory(leadId) {
  const load = useCallback(async () => {
    const [stages, notes] = await Promise.all([
      fetchLeadStageHistory(leadId),
      fetchLeadNotes(leadId),
    ]);
    return { stages, notes };
  }, [leadId]);

  const { data, isLoading, error, reload } = useFetch(load, EMPTY);
  return { ...data, isLoading, error, reload };
}
