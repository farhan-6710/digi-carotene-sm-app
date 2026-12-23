import { useQuery } from "@tanstack/react-query";

import { GrowthContentPerformanceCharts } from "@/components/growth/charts/GrowthContentPerformanceCharts";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchFacebookNumbers } from "@/services/growth/liveNumbersService";
import {
  buildFacebookContentStatCards,
  buildFacebookContentTypeSplit,
  buildFacebookEngagementByType,
} from "@/utils/growth/content/facebookStatCards";

// How the Facebook posts of the period did. The numbers come live from Meta
export function FacebookContent({ account, range }) {
  const query = useQuery({
    queryKey: QUERY_KEYS.FACEBOOK_NUMBERS(account.id, range.from, range.to),
    queryFn: () => fetchFacebookNumbers(account.id, range),
  });
  const posts = query.data?.posts ?? [];

  return (
    <>
      {query.isError ? <ErrorBanner message={query.error.message} onRetry={() => void query.refetch()} /> : null}
      {query.isLoadingError ? null : (
        <StatsCards cards={buildFacebookContentStatCards(posts)} isLoading={query.isPending} />
      )}
      {query.isPending ? <ChartSkeleton count={2} /> : null}
      {query.data ? (
        <GrowthContentPerformanceCharts
          isFacebook
          typeSplit={buildFacebookContentTypeSplit(posts)}
          engagementByType={buildFacebookEngagementByType(posts)}
          postRows={posts}
        />
      ) : null}
    </>
  );
}
