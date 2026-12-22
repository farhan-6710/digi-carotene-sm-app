import { GROWTH_AD_ACCOUNT_PARAM } from "@/constants/growth/shared/growthUrlParams";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { BackLinkButton } from "@/components/shared/BackLinkButton";

export function GrowthCampaignDetailBackButton({ adAccountId }) {
  const { campaignAnalyticsPath } = useGrowthPaths();
  const backPath = adAccountId
    ? `${campaignAnalyticsPath}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`
    : campaignAnalyticsPath;

  return (
    <BackLinkButton to={backPath} label="Back to campaign analytics" />
  );
}
