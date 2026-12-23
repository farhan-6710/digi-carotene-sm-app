import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";

// Back from a campaign to the list of campaigns, with the same ad account
export function GrowthCampaignDetailBackButton({ adAccountId }) {
  const { buildCampaignAnalyticsPath } = useGrowthPaths();

  return <BackLinkButton to={buildCampaignAnalyticsPath(adAccountId)} label="Back to campaign analytics" />;
}
