import { useFacebookOrganicAnalytics } from "@/features/growth-and-analytics/hooks/content/useFacebookOrganicAnalytics";
import { useInstagramPastPostsQuery } from "@/features/growth-and-analytics/hooks/content/useInstagramPastPostsQuery";
import { useInstagramDailyFollowersQuery } from "@/features/growth-and-analytics/hooks/dashboard/useInstagramDailyFollowersQuery";
import { useGrowthDateRange } from "@/features/growth-and-analytics/hooks/shared/useGrowthDateRange";
import { useGrowthOrganicAccountPicker } from "@/features/growth-and-analytics/hooks/shared/useGrowthOrganicAccountPicker";

/** Date range, active organic account and its Facebook or Instagram data for the dashboard. */
export function useGrowthDashboardData() {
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
  const { dailyFollowers, isFollowersLoading, followersError } =
    useInstagramDailyFollowersQuery(isFacebook, profileId, range);

  return {
    dateFilterProps,
    periodLabel,
    activeAccount,
    activeInstagramProfile,
    hasAccounts,
    isFacebook,
    facebookAnalytics,
    pastPosts,
    dailyFollowers,
    isLoading:
      isAccountsLoading ||
      (isFacebook
        ? isFacebookLoading
        : isPostsLoading || isFollowersLoading),
    error: accountsError || facebookError || postsError || followersError,
  };
}
