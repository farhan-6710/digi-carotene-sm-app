import { useCallback, useMemo, useState } from "react";

import type { Lead } from "@/features/crm/types/types";
import { fetchLeads } from "@/services/crm/leadsService";
import { useFetch } from "@/shared/hooks/useFetch";

const EMPTY: Lead[] = [];

/** Leads the merge dialog can search. Loads only while the dialog is open. */
export function useLeadMergeSearch(open: boolean, excludeId: string) {
  const load = useCallback(() => (open ? fetchLeads() : Promise.resolve(EMPTY)), [open]);
  const { data, isLoading } = useFetch(load, EMPTY);
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();

  const matches = useMemo(
    () =>
      data
        .filter(
          (lead) =>
            lead.id !== excludeId &&
            !lead.converted_client_id &&
            (needle === "" ||
              lead.name.toLowerCase().includes(needle) ||
              (lead.company ?? "").toLowerCase().includes(needle)),
        )
        .slice(0, 8),
    [data, excludeId, needle],
  );

  return { query, setQuery, matches, isLoading };
}
