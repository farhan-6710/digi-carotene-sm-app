import { useParams } from "react-router";

import { CampaignDetailTabs } from "@/features/growth-and-analytics/components/learning/CampaignDetailTabs";
import { LearningPageLayout } from "@/features/growth-and-analytics/components/learning/LearningPageLayout";
import { GROWTH_AD_ACCOUNT_PARAM } from "@/features/growth-and-analytics/constants/shared/growthUrlParams";
import { useLearning } from "@/features/growth-and-analytics/hooks/learning/useLearning";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";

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
