import { useParams } from "react-router";

import { AdDetailTabs } from "@/features/growth-and-analytics/components/learning/AdDetailTabs";
import { LearningPageLayout } from "@/features/growth-and-analytics/components/learning/LearningPageLayout";
import { useAdLearning } from "@/features/growth-and-analytics/hooks/learning/useAdLearning";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";

export function GrowthAdLearningPage() {
  const { campaignId = "", adsetId = "", adId = "" } = useParams();
  const { accountId } = useGrowthSelectedAdAccount();
  const { buildAdDetailPath } = useGrowthPaths();

  return (
    <LearningPageLayout
      learning={useAdLearning(adsetId, adId)}
      tabs={
        <AdDetailTabs campaignId={campaignId} adsetId={adsetId} adId={adId} adAccountId={accountId} active="learning" />
      }
      backPath={buildAdDetailPath(campaignId, adsetId, adId, accountId)}
      backLabel="Back"
      notFoundMessage="Ad not found."
    />
  );
}
