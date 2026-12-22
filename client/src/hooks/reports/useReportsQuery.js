import { useCallback, useMemo, useState } from "react";

import { fetchPostsForDateRange } from "@/services/reports/reportsService";
import {
  formatReportDateRangeLabel,
  toReportDateString,
} from "@/utils/reports/reportsFormat";
import {
  buildClientReportSummaries,
  flattenReportRows,
} from "@/utils/reports/reportsUtils";
import { buildReportStatCards } from "@/utils/reports/reportStatCards";
import { resolveStatusesForFetch } from "@/utils/reports/postStatusFilterUtils";

export function useReportsQuery() {
  const [appliedRange, setAppliedRange] = useState({
    from: undefined,
    to: undefined,
  });
  const [summaries, setSummaries] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasGenerated, setHasGenerated] = useState(false);

  const loadReport = useCallback(
    async (from, to, statusFilter) => {
      setIsLoading(true);
      setError(null);

      try {
        const posts = await fetchPostsForDateRange(
          toReportDateString(from),
          toReportDateString(to),
          resolveStatusesForFetch(statusFilter),
        );

        setSummaries(buildClientReportSummaries(posts));
        setAppliedRange({ from, to });
        setHasGenerated(true);
      } catch (loadError) {
        const message =
          loadError instanceof Error
            ? loadError.message
            : "Failed to generate the report.";
        setError(message);
        setSummaries([]);
        setHasGenerated(false);
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const rows = useMemo(
    () => flattenReportRows(summaries),
    [summaries],
  );

  const periodLabel = useMemo(
    () => formatReportDateRangeLabel(appliedRange.from, appliedRange.to),
    [appliedRange.from, appliedRange.to],
  );

  const appliedRangeLabel = useMemo(
    () => formatReportDateRangeLabel(appliedRange.from, appliedRange.to),
    [appliedRange.from, appliedRange.to],
  );

  const stats = useMemo(
    () => buildReportStatCards(summaries, hasGenerated, periodLabel),
    [hasGenerated, periodLabel, summaries],
  );

  return {
    appliedRange,
    setAppliedRange,
    summaries,
    isLoading,
    error,
    setError,
    hasGenerated,
    loadReport,
    rows,
    stats,
    periodLabel,
    appliedRangeLabel,
  };
}
