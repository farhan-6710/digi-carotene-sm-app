import { GROWTH_AD_ACCOUNT_PARAM } from "@/features/growth-and-analytics/constants/shared/growthUrlParams";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import { BackLinkButton } from "@/shared/components/BackLinkButton";

export function GrowthCampaignDetailBackButton({ adAccountId }) {
  const { campaignAnalyticsPath } = useGrowthPaths();
  const backPath = adAccountId
    ? `${campaignAnalyticsPath}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`
    : campaignAnalyticsPath;

  return (
    <BackLinkButton to={backPath} label="Back to campaign analytics" />
  );
}
