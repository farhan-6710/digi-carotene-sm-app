import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { getPeriodRange } from "@/utils/shared/periodUtils";
import { PERIOD_PRESETS } from "@/constants/shared/periods";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { PageLayout } from "@/components/layout/PageLayout";
import { ReportStatCards } from "@/components/reports/ReportStatCards";
import { ReportsTable } from "@/components/reports/ReportsTable";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchPosts } from "@/services/posts/postsService";
import {
  readReportRange,
  readReportStatuses,
  withReportRange,
  withReportStatuses,
} from "@/utils/reports/reportFilters";
import { formatReportRange } from "@/utils/reports/reportsFormat";
import { buildReportStatCards } from "@/utils/reports/reportStatCards";
import { buildClientReportSummaries } from "@/utils/reports/reportsUtils";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// A report needs a first and a last day, so there is no "All"
const REPORT_PRESETS = PERIOD_PRESETS.filter((preset) => preset.value.mode !== "all");

// The posts per client for a date range. The address holds the range and the statuses, so a report can be shared
export function ReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const range = readReportRange(searchParams);
  const statuses = readReportStatuses(searchParams);
  const from = range && serializeUrlDate(range.from);
  const to = range && serializeUrlDate(range.to);

  // Fetch every post of these days using the posts API. Without a range there is nothing to load
  const posts = useQuery({
    queryKey: QUERY_KEYS.REPORT_POSTS(from, to),
    queryFn: () => fetchPosts({ all: true, from, to }),
    enabled: Boolean(range),
  });

  const applyPeriod = (period) => {
    const newRange = getPeriodRange(period);
    setSearchParams((current) => withReportRange(current, newRange), { replace: true });
    // The same days again: load them once more
    if (serializeUrlDate(newRange.from) === from && serializeUrlDate(newRange.to) === to) void posts.refetch();
  };
  const changeStatuses = (newStatuses) =>
    setSearchParams((current) => withReportStatuses(current, newStatuses), { replace: true });

  const shownPosts = posts.data?.filter((post) => statuses.length === 0 || statuses.includes(post.status));
  const summaries = shownPosts && buildClientReportSummaries(shownPosts);
  const statCards = <ReportStatCards stats={buildReportStatCards(summaries, formatReportRange(range))} />;

  return (
    <PageLayout
      heading="Reports"
      description="View client post activity for any date range. Results are sorted by clients with the most posted content first."
      actions={<PeriodPicker value={range && { mode: "range", ...range }} onChange={applyPeriod} presets={REPORT_PRESETS} />}
    >
      {posts.isLoading ? <LoadingSkeleton>{statCards}</LoadingSkeleton> : statCards}

      {posts.error ? <ErrorBanner message={posts.error.message} onRetry={() => void posts.refetch()} /> : null}

      {posts.isLoadingError ? null : (
        <ReportsTable
          summaries={summaries ?? []}
          isLoading={posts.isLoading}
          hasRange={Boolean(range)}
          periodLabel={formatReportRange(range)}
          statuses={statuses}
          onStatusesChange={changeStatuses}
        />
      )}
    </PageLayout>
  );
}
