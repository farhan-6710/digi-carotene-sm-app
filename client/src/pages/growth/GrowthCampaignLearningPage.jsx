import { useParams } from "react-router";

import { CampaignDetailTabs } from "@/components/growth/learning/CampaignDetailTabs";
import { LearningPageLayout } from "@/components/growth/learning/LearningPageLayout";
import { GROWTH_AD_ACCOUNT_PARAM } from "@/constants/growth/shared/growthUrlParams";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";

// The learning tab of one campaign
export function GrowthCampaignLearningPage() {
  const { campaignId = "" } = useParams();
  const { accountId } = useGrowthSelectedAdAccount();
  const { campaignAnalyticsPath } = useGrowthPaths();

  return (
    <LearningPageLayout
      level="campaign"
      itemId={campaignId}
      tabs={<CampaignDetailTabs campaignId={campaignId} adAccountId={accountId} active="learning" />}
      backPath={accountId ? `${campaignAnalyticsPath}?${GROWTH_AD_ACCOUNT_PARAM}=${accountId}` : campaignAnalyticsPath}
      backLabel="Back to campaigns"
      notFoundMessage="Campaign not found."
    />
  );
}
