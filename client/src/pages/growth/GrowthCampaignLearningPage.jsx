import { useParams } from "react-router";

import { CampaignDetailTabs } from "@/components/growth/learning/CampaignDetailTabs";
import { LearningPageLayout } from "@/components/growth/learning/LearningPageLayout";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";

// The learning tab of one campaign
export function GrowthCampaignLearningPage() {
  const { campaignId = "" } = useParams();
  const { accountId } = useGrowthSelectedAdAccount();
  const { buildCampaignAnalyticsPath } = useGrowthPaths();

  return (
    <LearningPageLayout
      level="campaign"
      itemId={campaignId}
      tabs={<CampaignDetailTabs campaignId={campaignId} adAccountId={accountId} active="learning" />}
      backPath={buildCampaignAnalyticsPath(accountId)}
      backLabel="Back to campaigns"
      notFoundMessage="Campaign not found."
    />
  );
}
