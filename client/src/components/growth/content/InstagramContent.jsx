import { useQuery } from "@tanstack/react-query";

import { GrowthContentPerformanceCharts } from "@/components/growth/charts/GrowthContentPerformanceCharts";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchInstagramPosts } from "@/services/growth/instagramService";
import {
  buildContentStatCards,
  buildContentTypeSplit,
  buildEngagementByType,
} from "@/utils/growth/content/contentMetrics";
import { toPostRow } from "@/utils/growth/content/instagramPostMetrics";

const NO_POSTS = [];

// How the Instagram posts of the period did: the totals, two charts and a row for each post.
// profile: undefined when the account has no Instagram profile yet, so there are no posts to load
export function InstagramContent({ profile, range }) {
  // Fetch the posts of the period
  const query = useQuery({
    queryKey: QUERY_KEYS.INSTAGRAM_POSTS(profile?.id, range.from, range.to),
    queryFn: () => fetchInstagramPosts(profile.id, range),
    enabled: Boolean(profile),
  });
  const rows = (query.data ?? NO_POSTS).map(toPostRow);

  return (
    <>
      {query.isError ? <ErrorBanner message={query.error.message} onRetry={() => void query.refetch()} /> : null}

      {query.isLoadingError ? null : (
        <>
          <StatsCards cards={buildContentStatCards(rows)} isLoading={query.isLoading} />
          {query.isLoading ? (
            <ChartSkeleton count={2} />
          ) : (
            <GrowthContentPerformanceCharts
              isFacebook={false}
              typeSplit={buildContentTypeSplit(rows)}
              engagementByType={buildEngagementByType(rows)}
              postRows={rows}
            />
          )}
        </>
      )}
    </>
  );
}
