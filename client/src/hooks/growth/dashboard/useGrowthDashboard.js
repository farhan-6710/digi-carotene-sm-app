import { useMemo } from "react";

import { useGrowthDashboardData } from "@/hooks/growth/dashboard/useGrowthDashboardData";
import { buildContentTypeSplit } from "@/utils/growth/content/contentMetrics";
import {
  buildFacebookContentTypeSplit,
  buildFacebookDashboardStatCards,
} from "@/utils/growth/content/facebookStatCards";
import {
  aggregatePostsToDailyRows,
  mapPastPostToPostRow,
  sumPostInteractionTotals,
} from "@/utils/growth/content/instagramPostMetrics";
import { buildDashboardStatCards } from "@/utils/growth/dashboard/dashboardMetrics";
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
