import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchSalesReport } from "@/services/analytics-reports/sales-report/salesReportService";
import { readLeadDateRange } from "@/utils/leads/leadDateFilter";
import { filterLeadsByHistory, needsLeadHistory } from "@/utils/leads/leadHistoryFilter";

const NO_LEADS = [];

// The leads that match a link from the funnel, Qualified, Won or Lost of the sales report. For the list and the board.
// Without such a link it loads nothing and gives all leads back
export function useLeadHistoryFilter(leads, filters) {
  const isNeeded = needsLeadHistory(filters);
  const range = readLeadDateRange(filters.reached ? filters.created : filters.becameIn);
  const from = range?.from.toISOString();
  const to = range?.to.toISOString();

  // Fetch the stage changes using the sales overview API, the same as the report counts
  const historyQuery = useQuery({
    queryKey: QUERY_KEYS.SALES_OVERVIEW(from, to),
    queryFn: () => fetchSalesReport({ from, to }),
    enabled: isNeeded,
    gcTime: 0,
  });
  const history = historyQuery.data?.history;

  const leadsWithHistory = useMemo(() => {
    if (!isNeeded) return leads;
    return history ? filterLeadsByHistory(leads, history, filters) : NO_LEADS;
  }, [isNeeded, leads, history, filters]);

  return {
    leads: leadsWithHistory,
    isLoading: historyQuery.isLoading,
    // An error of an earlier link does not count once the filter is gone
    isLoadingError: isNeeded && historyQuery.isLoadingError,
    error: isNeeded ? historyQuery.error : null,
    reload: () => (isNeeded ? void historyQuery.refetch() : undefined),
  };
}
