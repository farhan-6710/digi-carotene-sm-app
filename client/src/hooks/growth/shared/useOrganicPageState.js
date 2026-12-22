import { useAccountRefetch } from "@/hooks/growth/shared/useAccountRefetch";
import { useGrowthSelectedAccount } from "@/hooks/growth/shared/useGrowthSelectedAccount";
import { getOrganicDashboardMode } from "@/utils/growth/shared/platformConfig";

/** Which organic page state to show (no accounts, coming soon, live) and the Instagram refetch. */
export function useOrganicPageState(hasAccounts, isLoading) {
  const { activeAccount } = useGrowthSelectedAccount();
  const { refetchOrganic, modalProps } = useAccountRefetch();
  const dashboardMode = getOrganicDashboardMode(activeAccount?.platform);
  const showNoAccounts = !hasAccounts && !isLoading;
  const showComingSoon = hasAccounts && dashboardMode === "coming_soon";
  const showLive = hasAccounts && dashboardMode === "live";
  const canRefetch = showLive && activeAccount?.platform === "instagram";

  return { activeAccount, refetchOrganic, modalProps, showNoAccounts, showComingSoon, showLive, canRefetch };
}
