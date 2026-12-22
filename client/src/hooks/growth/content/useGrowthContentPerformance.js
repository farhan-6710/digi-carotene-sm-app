import { useMemo } from "react";

import { useFacebookOrganicAnalytics } from "@/hooks/growth/content/useFacebookOrganicAnalytics";
import { useInstagramPastPostsQuery } from "@/hooks/growth/content/useInstagramPastPostsQuery";
import { useGrowthDateRange } from "@/hooks/growth/shared/useGrowthDateRange";
import { useGrowthOrganicAccountPicker } from "@/hooks/growth/shared/useGrowthOrganicAccountPicker";
import {
  buildContentStatCards,
  buildContentTypeSplit,
  buildEngagementByType,
  mapPostRows,
} from "@/utils/growth/content/contentMetrics";
import {
  buildFacebookContentStatCards,
  buildFacebookContentTypeSplit,
  buildFacebookEngagementByType,
} from "@/utils/growth/content/facebookStatCards";
import { mapPastPostToPostRow } from "@/utils/growth/content/instagramPostMetrics";

export function useGrowthContentPerformance() {
  const { range, dateFilterProps, periodLabel } = useGrowthDateRange();
  const {
    activeAccount,
    activeInstagramProfile,
    isAccountsLoading,
    accountsError,
    hasAccounts,
  } = useGrowthOrganicAccountPicker();

  const isFacebook = activeAccount?.platform === "facebook";
  const profileId = activeInstagramProfile?.id ?? "";

  const {
    analytics: facebookAnalytics,
    isLoading: isFacebookLoading,
    error: facebookError,
  } = useFacebookOrganicAnalytics(activeAccount, range);

  const { pastPosts, isPostsLoading, postsError } = useInstagramPastPostsQuery(
    isFacebook,
    profileId,
    range,
  );

  const posts = useMemo(
    () => pastPosts.map(mapPastPostToPostRow),
    [pastPosts],
  );

  const statCards = useMemo(
    () =>
      isFacebook
        ? buildFacebookContentStatCards(facebookAnalytics.posts)
        : buildContentStatCards(posts),
    [facebookAnalytics.posts, isFacebook, posts],
  );
  const typeSplit = useMemo(
    () =>
      isFacebook
        ? buildFacebookContentTypeSplit(facebookAnalytics.posts)
        : buildContentTypeSplit(posts),
    [facebookAnalytics.posts, isFacebook, posts],
  );
  const engagementByType = useMemo(
    () =>
      isFacebook
        ? buildFacebookEngagementByType(facebookAnalytics.posts)
        : buildEngagementByType(posts),
    [facebookAnalytics.posts, isFacebook, posts],
  );
  const postRows = useMemo(
    () =>
      isFacebook ? facebookAnalytics.contentRows : mapPostRows(posts),
    [facebookAnalytics.contentRows, isFacebook, posts],
  );

  return {
    statCards,
    typeSplit,
    engagementByType,
    postRows,
    isFacebook,
    isLoading:
      isAccountsLoading || (isFacebook ? isFacebookLoading : isPostsLoading),
    error: accountsError || facebookError || postsError,
    dateFilterProps,
    periodLabel,
    hasAccounts,
  };
}
