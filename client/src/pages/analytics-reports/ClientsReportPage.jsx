import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { getPeriodRange } from "@/utils/shared/periodUtils";
import { PERIOD_PRESETS } from "@/constants/shared/periods";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { ReportCharts } from "@/components/analytics-reports/ReportCharts";
import { PageLayout } from "@/components/layout/PageLayout";
import { ClientsReportTable } from "@/components/analytics-reports/ClientsReportTable";
import { AnalyticsReportsTabs } from "@/components/analytics-reports/AnalyticsReportsTabs";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePeriod } from "@/hooks/shared/usePeriod";
import { fetchPosts } from "@/services/posts/postsService";
import {
  readReportRange,
  readReportStatuses,
  withReportRange,
  withReportStatuses,
} from "@/utils/analytics-reports/clientsReportFilters";
import { formatReportRange } from "@/utils/analytics-reports/clientsReportFormat";
import { buildReportStatCards } from "@/utils/analytics-reports/clientsReportCards";
import { buildClientReportSummaries } from "@/utils/analytics-reports/clientsReportSummaries";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// A report needs a first and a last day, so there is no "All"
const REPORT_PRESETS = PERIOD_PRESETS.filter((preset) => preset.value.mode !== "all");

// Analytics & Reports → Clients: the posts per client for a date range, and the charts about clients below them. The address holds the range and the statuses, so a report can be shared
export function ClientsReportPage() {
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

  // The charts have a period of their own, because they also show without a date range
  const charts = usePeriod();

  const shownPosts = posts.data?.filter((post) => statuses.length === 0 || statuses.includes(post.status));
  const summaries = shownPosts && buildClientReportSummaries(shownPosts);

  const periodPicker = (
    <PeriodPicker size="default" value={range && { mode: "range", ...range }} onChange={applyPeriod} presets={REPORT_PRESETS} />
  );

  return (
    <PageLayout
      heading="Analytics & Reports"
      description="View client post activity for any date range. Results are sorted by clients with the most posted content first."
      tabs={<AnalyticsReportsTabs activeId="clients" />}
      actions={<div className="max-sm:hidden">{periodPicker}</div>}
    >
      {/* On a phone the period stands below the tabs, as on Sales: long dates beside the title would push the tabs down */}
      <div className="sm:hidden">{periodPicker}</div>
      <StatsCards cards={buildReportStatCards(summaries, formatReportRange(range))} isLoading={posts.isLoading} />

      {posts.error ? <ErrorBanner message={posts.error.message} onRetry={() => void posts.refetch()} /> : null}

      {posts.isLoadingError ? null : (
        <ClientsReportTable
          summaries={summaries ?? []}
          isLoading={posts.isLoading}
          hasRange={Boolean(range)}
          periodLabel={formatReportRange(range)}
          statuses={statuses}
          onStatusesChange={changeStatuses}
        />
      )}

      <SectionHeading heading="Clients in numbers" actions={<PeriodPicker {...charts.periodProps} />} />
      <ReportCharts report="clients" period={charts.period} periodLabel={charts.periodLabel} />
    </PageLayout>
  );
}
