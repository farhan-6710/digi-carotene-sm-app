import { useMemo } from "react";

import { useFacebookOrganicAnalytics } from "@/features/growth-and-analytics/hooks/content/useFacebookOrganicAnalytics";
import { useInstagramPastPostsQuery } from "@/features/growth-and-analytics/hooks/content/useInstagramPastPostsQuery";
import { useSaveGrowthReport } from "@/features/growth-and-analytics/hooks/reports/useSaveGrowthReport";
import { useGrowthDateRange } from "@/features/growth-and-analytics/hooks/shared/useGrowthDateRange";
import { useGrowthOrganicAccountPicker } from "@/features/growth-and-analytics/hooks/shared/useGrowthOrganicAccountPicker";
import {
  buildContentStatCards,
  buildContentTypeSplit,
  buildEngagementByType,
  mapPostRows,
} from "@/features/growth-and-analytics/utils/content/contentMetrics";
import {
  buildFacebookContentStatCards,
  buildFacebookContentTypeSplit,
  buildFacebookEngagementByType,
} from "@/features/growth-and-analytics/utils/content/facebookStatCards";
import { mapPastPostToPostRow } from "@/features/growth-and-analytics/utils/content/instagramPostMetrics";

export function useGrowthContentPerformance() {
  const { range, dateFilterProps, periodLabel } = useGrowthDateRange();
  const {
    activeAccount,
    activeInstagramProfile,
    isAccountsLoading,
    accountsError,
    hasAccounts,
  } = useGrowthOrganicAccountPicker();

  const { isGeneratingReport, saveReport } = useSaveGrowthReport(range);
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

  const generateReport = async () => {
    if (!activeAccount) return;
    await saveReport({
      title: `${activeAccount.accountName} — Content Performance`,
      type: "content_performance",
      platform: activeAccount.platform,
    });
  };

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
    generateReport,
    isGeneratingReport,
    hasAccounts,
  };
}
