import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { formatDateRange, getPeriodRange } from "@/utils/shared/periods";
import { DEFAULT_PERIOD } from "@/constants/shared/periods";
import { REPORT_PRESETS } from "@/constants/analytics-reports/client-report/clientReport";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { ReportCharts } from "@/components/analytics-reports/ReportCharts";
import { PageLayout } from "@/components/layout/PageLayout";
import { ClientsReportTable } from "@/components/analytics-reports/ClientsReportTable";
import { AnalyticsReportsTabs } from "@/components/analytics-reports/AnalyticsReportsTabs";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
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
import { buildReportStatCards } from "@/utils/analytics-reports/clientsReportCards";
import { buildClientReportSummaries } from "@/utils/analytics-reports/clientsReportSummaries";
import { toIsoDay } from "@/utils/shared/isoDay";

// Analytics & Reports → Clients: the posts per client for a date range, and the charts about clients below them.
// The address holds the range and the statuses, so a report can be shared. Without a range it shows this month
export function ClientsReportPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const chosenRange = readReportRange(searchParams);
  const period = chosenRange ? { mode: "range", ...chosenRange } : DEFAULT_PERIOD;
  const range = getPeriodRange(period);
  const periodLabel = formatDateRange(range);
  const statuses = readReportStatuses(searchParams);
  const from = toIsoDay(range.from);
  const to = toIsoDay(range.to);

  // Fetch every post of these days using the posts API.
  const posts = useQuery({
    queryKey: QUERY_KEYS.REPORT_POSTS(from, to),
    queryFn: () => fetchPosts({ from, to }),
  });

  const applyPeriod = (newPeriod) => {
    const newRange = getPeriodRange(newPeriod);
    setSearchParams((current) => withReportRange(current, newRange), { replace: true });
    // The same days again: load them once more
    if (toIsoDay(newRange.from) === from && toIsoDay(newRange.to) === to) void posts.refetch();
  };
  const changeStatuses = (newStatuses) =>
    setSearchParams((current) => withReportStatuses(current, newStatuses), { replace: true });

  // The charts have a period of their own, which the address does not hold
  const charts = usePeriod();

  const shownPosts = posts.data?.filter((post) => statuses.length === 0 || statuses.includes(post.status));
  const summaries = shownPosts && buildClientReportSummaries(shownPosts);

  return (
    <PageLayout
      heading="Analytics & Reports"
      description="Compare how many posts your clients get."
      tabs={<AnalyticsReportsTabs activeId="clients" />}
      wideAction={
        <PeriodPicker size="default" value={period} onChange={applyPeriod} presets={REPORT_PRESETS} />
      }
    >
      <StatsCards cards={buildReportStatCards(summaries, periodLabel)} isLoading={posts.isLoading} />

      {posts.error ? <ErrorBanner message={posts.error.message} onRetry={() => void posts.refetch()} /> : null}

      {posts.isLoadingError ? null : (
        <ClientsReportTable
          summaries={summaries ?? []}
          isLoading={posts.isLoading}
          periodLabel={periodLabel}
          statuses={statuses}
          onStatusesChange={changeStatuses}
        />
      )}

      <FadeIn className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <h2 className="section-title">Clients in numbers</h2>
        <PeriodPicker {...charts.periodProps} />
      </FadeIn>
      <ReportCharts report="clients" period={charts.period} periodLabel={charts.periodLabel} />
    </PageLayout>
  );
}
