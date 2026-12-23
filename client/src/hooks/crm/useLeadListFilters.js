import { useMemo } from "react";
import { useSearchParams } from "react-router";

import { LEAD_PARAM } from "@/constants/crm/leadList";
import { parseLeadFilters, savedViewQuery, withLeadFilters } from "@/utils/crm/leadListParams";

// The filters, "show closed" and "deleted" of the list and the board. They live in the address, so a link keeps them.
// Changing one adds nothing to the browser's history, applying a view does
export function useLeadListFilters() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseLeadFilters(params), [params]);

  const setFlag = (key, isOn) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (isOn) next.set(key, "1");
        else next.delete(key);
        return next;
      },
      { replace: true },
    );

  return {
    filters,
    setFilters: (changes) => setParams((current) => withLeadFilters(current, changes), { replace: true }),
    clearFilters: () => setParams(new URLSearchParams(), { replace: true }),
    applyView: (query) => setParams(new URLSearchParams(query)),
    currentViewQuery: savedViewQuery(params),
    showClosed: params.get(LEAD_PARAM.CLOSED) === "1",
    setShowClosed: (isOn) => setFlag(LEAD_PARAM.CLOSED, isOn),
    showDeleted: params.get(LEAD_PARAM.DELETED) === "1",
    setShowDeleted: (isOn) => setFlag(LEAD_PARAM.DELETED, isOn),
  };
}
