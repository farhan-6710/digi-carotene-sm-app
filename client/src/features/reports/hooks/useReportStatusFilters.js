import { useCallback, useState } from "react";
import { useSearchParams } from "react-router";

import {
  buildReportStatusSearchParams,
  parseReportStatusFilterFromSearchParams,
} from "@/features/reports/utils/reportsUrlParams";
import { togglePostStatusFilter } from "@/features/reports/utils/postStatusFilterUtils";

export function useReportStatusFilters({
  appliedRange,
  loadReport,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState(
    () => parseReportStatusFilterFromSearchParams(searchParams),
  );

  const syncStatusesToUrl = useCallback(
    (filter) => {
      setSearchParams(
        (current) => buildReportStatusSearchParams(filter, current),
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const toggleStatusFilter = useCallback(
    (target) => {
      const nextFilter = togglePostStatusFilter(statusFilter, target);

      setStatusFilter(nextFilter);
      syncStatusesToUrl(nextFilter);

      if (appliedRange.from) {
        const to = appliedRange.to ?? appliedRange.from;
        void loadReport(appliedRange.from, to, nextFilter);
      }
    },
    [
      appliedRange.from,
      appliedRange.to,
      loadReport,
      statusFilter,
      syncStatusesToUrl,
    ],
  );

  return {
    statusFilter,
    showAll: statusFilter.showAll,
    activeStatuses: statusFilter.statuses,
    setStatusFilter,
    toggleStatusFilter,
    syncStatusesToUrl,
    searchParams,
    setSearchParams,
  };
}
