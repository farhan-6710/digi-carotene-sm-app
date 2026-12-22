import { useParams } from "react-router";

import { CampaignDetailTabs } from "@/components/growth/learning/CampaignDetailTabs";
import { LearningPageLayout } from "@/components/growth/learning/LearningPageLayout";
import { GROWTH_AD_ACCOUNT_PARAM } from "@/constants/growth/shared/growthUrlParams";
import { useLearning } from "@/hooks/growth/learning/useLearning";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";

export function GrowthCampaignLearningPage() {
  const { campaignId = "" } = useParams();
  const { accountId } = useGrowthSelectedAdAccount();
  const { campaignAnalyticsPath } = useGrowthPaths();
  const { benchmark, ...learning } = useLearning("campaign", campaignId, campaignId);

  return (
    <LearningPageLayout
      learning={learning}
      benchmark={benchmark}
      tabs={<CampaignDetailTabs campaignId={campaignId} adAccountId={accountId} active="learning" />}
      backPath={accountId ? `${campaignAnalyticsPath}?${GROWTH_AD_ACCOUNT_PARAM}=${accountId}` : campaignAnalyticsPath}
      backLabel="Back to campaigns"
      notFoundMessage="Campaign not found."
      detail={learning.view?.status}
    />
  );
}
