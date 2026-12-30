import { useMemo } from "react";
import { useSearchParams } from "react-router";

import { LEAD_PARAM } from "@/constants/leads/leadList";
import { pageFromParams, parseLeadFilters, savedViewQuery, withLeadFilters } from "@/utils/leads/leadListParams";

// The filters, the page, "show closed" and "deleted" of the list and the board. They live in the address, so a link
// keeps them, and Back returns to the same place.
// Changing one adds nothing to the browser's history, applying a view does
export function useLeadListFilters() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseLeadFilters(params), [params]);

  // An empty value takes the key out of the address
  const setParam = (key, value) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(key, value);
        else next.delete(key);
        if (key !== LEAD_PARAM.PAGE) next.delete(LEAD_PARAM.PAGE);
        return next;
      },
      { replace: true },
    );

  return {
    filters,
    linkWith: (changes) => `?${withLeadFilters(params, changes)}`,
    page: pageFromParams(params),
    setPage: (page) => setParam(LEAD_PARAM.PAGE, page > 1 ? String(page) : ""),
    setFilters: (changes) => setParams((current) => withLeadFilters(current, changes), { replace: true }),
    clearFilters: () => setParams(new URLSearchParams(), { replace: true }),
    applyView: (query) => setParams(new URLSearchParams(query)),
    currentViewQuery: savedViewQuery(params),
    boardStage: params.get(LEAD_PARAM.BOARD_STAGE),
    setBoardStage: (stage) => setParam(LEAD_PARAM.BOARD_STAGE, stage),
    showClosed: params.get(LEAD_PARAM.CLOSED) === "1",
    setShowClosed: (isOn) => setParam(LEAD_PARAM.CLOSED, isOn ? "1" : ""),
    showDeleted: params.get(LEAD_PARAM.DELETED) === "1",
    setShowDeleted: (isOn) => setParam(LEAD_PARAM.DELETED, isOn ? "1" : ""),
  };
}
