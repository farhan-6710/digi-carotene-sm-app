import { useQuery } from "@tanstack/react-query";

import { GrowthDashboardCharts } from "@/components/growth/charts/GrowthDashboardCharts";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchFacebookNumbers } from "@/services/growth/liveNumbersService";
import {
  buildFacebookContentTypeSplit,
  buildFacebookDashboardStatCards,
} from "@/utils/growth/content/facebookStatCards";

// Gives the cards their shape while the numbers load
const NO_NUMBERS = { pageImpressions: 0, pageEngagements: 0, fanAdds: 0 };

// The overview of one Facebook Page. Its numbers come live from Meta
export function FacebookOverview({ account, range }) {
  const query = useQuery({
    queryKey: QUERY_KEYS.FACEBOOK_NUMBERS(account.id, range.from, range.to),
    queryFn: () => fetchFacebookNumbers(account.id, range),
  });

  return (
    <>
      {query.isError ? <ErrorBanner message={query.error.message} onRetry={() => void query.refetch()} /> : null}
      {query.isLoadingError ? null : (
        <StatsCards
          cards={buildFacebookDashboardStatCards(account, query.data ?? NO_NUMBERS)}
          isLoading={query.isPending}
        />
      )}
      {query.isPending ? <ChartSkeleton count={2} /> : null}
      {query.data ? (
        <GrowthDashboardCharts
          isFacebook
          postsDataRows={query.data.dailyRows}
          contentTypeSplit={buildFacebookContentTypeSplit(query.data.posts)}
        />
      ) : null}
    </>
  );
}
