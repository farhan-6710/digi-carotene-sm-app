import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";

import { LEAD_PARAM } from "@/features/crm/constants/leadList";
import type { LeadListFilters } from "@/features/crm/types/leadListTypes";
import {
  parseLeadFilters,
  savedViewQuery,
  withLeadFilters,
} from "@/features/crm/utils/leadListParams";

/** Filters, "show closed" and "deleted" view — all read from / written to the URL. */
export function useLeadListFilters() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseLeadFilters(params), [params]);

  const setFilters = useCallback(
    (patch: Partial<LeadListFilters>) =>
      setParams((current) => withLeadFilters(current, patch), { replace: true }),
    [setParams],
  );

  const setFlag = useCallback(
    (key: string, value: string | null) =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (value) next.set(key, value);
          else next.delete(key);
          return next;
        },
        { replace: true },
      ),
    [setParams],
  );

  return {
    filters,
    setFilters,
    clearFilters: () => setParams(new URLSearchParams(), { replace: true }),
    applyView: (query: string) => setParams(new URLSearchParams(query)),
    currentViewQuery: savedViewQuery(params),
    showClosed: params.get(LEAD_PARAM.CLOSED) === "1",
    setShowClosed: (on: boolean) => setFlag(LEAD_PARAM.CLOSED, on ? "1" : null),
    showDeleted: params.get(LEAD_PARAM.DELETED) === "1",
    setShowDeleted: (on: boolean) => setFlag(LEAD_PARAM.DELETED, on ? "1" : null),
  };
}
