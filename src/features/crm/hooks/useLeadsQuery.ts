import { useCallback } from "react";

import type { Lead } from "@/features/crm/types/types";
import { fetchLeads } from "@/services/crm/leadsService";
import { useFetch } from "@/shared/hooks/useFetch";

/** All visible leads, or soft-deleted ones (admin "Deleted" view). */
export function useLeadsQuery(deleted = false) {
  const load = useCallback(() => fetchLeads({ deleted }), [deleted]);
  const {
    data: leads,
    setData: setLeads,
    isLoading,
    error,
    setError,
    reload,
  } = useFetch<Lead[]>(load, []);

  return { leads, setLeads, isLoading, error, setError, reload };
}
