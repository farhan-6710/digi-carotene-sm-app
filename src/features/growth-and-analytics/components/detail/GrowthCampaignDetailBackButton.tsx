import { GROWTH_AD_ACCOUNT_PARAM } from "@/features/growth-and-analytics/constants/shared/growthUrlParams";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import type { GrowthCampaignDetailBackButtonProps } from "@/features/growth-and-analytics/types/detailComponents";
import { BackLinkButton } from "@/shared/components/BackLinkButton";

export function GrowthCampaignDetailBackButton({ adAccountId }: GrowthCampaignDetailBackButtonProps) {
  const { campaignAnalyticsPath } = useGrowthPaths();
  const backPath = adAccountId
    ? `${campaignAnalyticsPath}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`
    : campaignAnalyticsPath;

  return (
    <BackLinkButton to={backPath} label="Back to campaign analytics" />
  );
}
