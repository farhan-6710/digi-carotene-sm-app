import { useFacebookOrganicAnalytics } from "@/hooks/growth/content/useFacebookOrganicAnalytics";
import { useInstagramPastPostsQuery } from "@/hooks/growth/content/useInstagramPastPostsQuery";
import { useInstagramDailyFollowersQuery } from "@/hooks/growth/dashboard/useInstagramDailyFollowersQuery";
import { useGrowthDateRange } from "@/hooks/growth/shared/useGrowthDateRange";
import { useGrowthOrganicAccountPicker } from "@/hooks/growth/shared/useGrowthOrganicAccountPicker";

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
