import { Fragment, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { subDays } from "date-fns";

import { BestPostsCard } from "@/components/results/social-media/BestPostsCard";
import { OverviewNumbers } from "@/components/results/social-media/OverviewNumbers";
import { SocialMediaChart } from "@/components/results/social-media/SocialMediaChart";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FACEBOOK_CHART_NUMBERS } from "@/constants/results/social-media/socialMedia";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchFacebookNumbers } from "@/services/results/liveNumbersService";
import { getPeriodBefore, hasNumbersIn } from "@/utils/results/social-media/comparePeriods";
import { sumFacebook, toFacebookChartRows } from "@/utils/results/social-media/overviewNumbers";
import { toIsoDay } from "@/utils/shared/isoDay";

// Facebook gives no reach for a post, so its reactions, comments and shares decide
const BEST_BY = { value: "engagementRate", unit: "interactions" };

// The overview of one Facebook Page. Its numbers come live from Facebook, up to yesterday
export function FacebookOverview({ account, range }) {
  const lastDay = toIsoDay(subDays(new Date(), 1));
  const periodBefore = getPeriodBefore(range, lastDay);

  // Fetch the numbers of the period
  const query = useQuery({
    queryKey: QUERY_KEYS.FACEBOOK_NUMBERS(account.id, range.from, range.to),
    queryFn: () => fetchFacebookNumbers(account.id, range),
  });

  // Fetch the period before. When that fails, the page only compares nothing
  const beforeQuery = useQuery({
    queryKey: QUERY_KEYS.FACEBOOK_NUMBERS(account.id, periodBefore?.from, periodBefore?.to),
    queryFn: () => fetchFacebookNumbers(account.id, periodBefore),
    enabled: Boolean(periodBefore && query.data),
  });

  const chartRows = useMemo(() => (query.data ? toFacebookChartRows(query.data) : []), [query.data]);

  return (
    // key: another account or period comes in softly again
    <Fragment key={`${account.id} ${range.from} ${range.to}`}>
      {query.isError ? <ErrorBanner message={query.error.message} onRetry={() => void query.refetch()} /> : null}
      {query.isLoadingError ? null : (
        <OverviewNumbers
          followers={account.followers}
          now={query.data ? sumFacebook(query.data) : undefined}
          before={periodBefore && beforeQuery.data ? sumFacebook(beforeQuery.data) : undefined}
          periodBefore={periodBefore}
          hasNumbers={hasNumbersIn(range, lastDay)}
          reachLabel="Views"
          isLoading={query.isPending}
        />
      )}
      {query.isPending ? <ChartSkeleton count={2} /> : null}
      {query.data ? (
        <div className="grid gap-section lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <SocialMediaChart rows={chartRows} numbers={FACEBOOK_CHART_NUMBERS} range={range} lastDay={lastDay} />
          <BestPostsCard posts={query.data.posts} sortBy={BEST_BY} isFacebook />
        </div>
      ) : null}
    </Fragment>
  );
}
