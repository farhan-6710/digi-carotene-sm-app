import { useCallback } from "react";

import type { LeadNote, LeadStageHistoryEntry } from "@/features/crm/types/types";
import { fetchLeadNotes, fetchLeadStageHistory } from "@/services/crm/leadsService";
import { useFetch } from "@/shared/hooks/useFetch";

type SalesHistory = { stages: LeadStageHistoryEntry[]; notes: LeadNote[] };

const EMPTY: SalesHistory = { stages: [], notes: [] };

/** Read-only stage history + notes of the lead a client was converted from. */
export function useClientSalesHistory(leadId: string) {
  const load = useCallback(async (): Promise<SalesHistory> => {
    const [stages, notes] = await Promise.all([
      fetchLeadStageHistory(leadId),
      fetchLeadNotes(leadId),
    ]);
    return { stages, notes };
  }, [leadId]);

  const { data, isLoading, error, reload } = useFetch<SalesHistory>(load, EMPTY);
  return { ...data, isLoading, error, reload };
}
