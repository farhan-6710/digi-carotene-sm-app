import { useQuery } from "@tanstack/react-query";

import { GrowthDashboardCharts } from "@/components/growth/charts/GrowthDashboardCharts";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchInstagramFollowers, fetchInstagramPosts } from "@/services/growth/instagramService";
import { buildContentTypeSplit } from "@/utils/growth/content/contentMetrics";
import { countFollowers, sumFollowersGained, toPostRow } from "@/utils/growth/content/instagramPostMetrics";
import { buildDashboardStatCards } from "@/utils/growth/dashboard/dashboardMetrics";

const NO_ROWS = [];

// The overview of one Instagram account: its followers and what its posts of the period reached.
// profile: undefined when the account has no Instagram profile yet, so there are no posts to load
export function InstagramOverview({ account, profile, range }) {
  // Fetch the posts of the period
  const postsQuery = useQuery({
    queryKey: QUERY_KEYS.INSTAGRAM_POSTS(profile?.id, range.from, range.to),
    queryFn: () => fetchInstagramPosts(profile.id, range),
    enabled: Boolean(profile),
  });

  // Fetch the followers gained in the period
  const followersQuery = useQuery({
    queryKey: QUERY_KEYS.INSTAGRAM_FOLLOWERS(profile?.id, range.from, range.to),
    queryFn: () => fetchInstagramFollowers(profile.id, range),
    enabled: Boolean(profile),
  });

  const posts = postsQuery.data ?? NO_ROWS;
  const followersGained = sumFollowersGained(followersQuery.data ?? NO_ROWS);
  const isLoading = postsQuery.isLoading || followersQuery.isLoading;
  const failed = [postsQuery, followersQuery].filter((query) => query.isError);

  return (
    <>
      {failed.length > 0 ? (
        <ErrorBanner
          message={failed[0].error.message}
          onRetry={() => failed.forEach((query) => void query.refetch())}
        />
      ) : null}

      {/* The cards need both, so one that did not load never shows as 0 */}
      {failed.some((query) => query.isLoadingError) ? null : (
        <>
          <StatsCards
            cards={buildDashboardStatCards(posts, countFollowers(account, profile), followersGained)}
            isLoading={isLoading}
          />
          {isLoading ? (
            <ChartSkeleton count={2} />
          ) : (
            <GrowthDashboardCharts
              isFacebook={false}
              postsDataRows={posts.map((post) => ({ ...post, date: post.created_at.slice(0, 10) }))}
              contentTypeSplit={buildContentTypeSplit(posts.map(toPostRow))}
            />
          )}
        </>
      )}
    </>
  );
}
