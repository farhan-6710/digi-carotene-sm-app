import { useMemo } from "react";

import { useGrowthDashboardData } from "@/features/growth-and-analytics/hooks/dashboard/useGrowthDashboardData";
import { buildContentTypeSplit } from "@/features/growth-and-analytics/utils/content/contentMetrics";
import {
  buildFacebookContentTypeSplit,
  buildFacebookDashboardStatCards,
} from "@/features/growth-and-analytics/utils/content/facebookStatCards";
import {
  aggregatePostsToDailyRows,
  mapPastPostToPostRow,
  sumPostInteractionTotals,
} from "@/features/growth-and-analytics/utils/content/instagramPostMetrics";
import { buildDashboardStatCards } from "@/features/growth-and-analytics/utils/dashboard/dashboardMetrics";
import { sumFollowersGained } from "@/services/growth/instagramDailyFollowersService";

export function useGrowthDashboard() {
  const {
    dateFilterProps,
    periodLabel,
    activeAccount,
    activeInstagramProfile,
    hasAccounts,
    isFacebook,
    facebookAnalytics,
    pastPosts,
    dailyFollowers,
    isLoading,
    error,
  } = useGrowthDashboardData();

  const posts = useMemo(
    () => pastPosts.map(mapPastPostToPostRow),
    [pastPosts],
  );

  const postsDataRows = useMemo(() => {
    if (isFacebook) return facebookAnalytics.dailyRows;
    return activeInstagramProfile
      ? aggregatePostsToDailyRows(pastPosts, activeInstagramProfile)
      : [];
  }, [
    activeInstagramProfile,
    facebookAnalytics.dailyRows,
    isFacebook,
    pastPosts,
  ]);

  const interactionTotals = useMemo(
    () =>
      isFacebook
        ? facebookAnalytics.interactionTotals
        : sumPostInteractionTotals(pastPosts),
    [facebookAnalytics.interactionTotals, isFacebook, pastPosts],
  );

  const followersGained = useMemo(
    () =>
      isFacebook
        ? facebookAnalytics.fanAdds
        : sumFollowersGained(dailyFollowers),
    [dailyFollowers, facebookAnalytics.fanAdds, isFacebook],
  );

  const statCards = useMemo(() => {
    if (isFacebook && activeAccount) {
      return buildFacebookDashboardStatCards(activeAccount, facebookAnalytics);
    }
    return buildDashboardStatCards(
      postsDataRows,
      activeAccount,
      interactionTotals,
      followersGained,
    );
  }, [
    activeAccount,
    facebookAnalytics,
    followersGained,
    interactionTotals,
    isFacebook,
    postsDataRows,
  ]);

  const contentTypeSplit = useMemo(
    () =>
      isFacebook
        ? buildFacebookContentTypeSplit(facebookAnalytics.posts)
        : buildContentTypeSplit(posts),
    [facebookAnalytics.posts, isFacebook, posts],
  );

  return {
    statCards,
    postsDataRows,
    contentTypeSplit,
    isFacebook,
    isLoading,
    error,
    dateFilterProps,
    periodLabel,
    hasAccounts,
  };
}
