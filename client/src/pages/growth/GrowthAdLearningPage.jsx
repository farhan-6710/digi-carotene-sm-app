import { useParams } from "react-router";

import { AdDetailTabs } from "@/components/growth/learning/AdDetailTabs";
import { LearningPageLayout } from "@/components/growth/learning/LearningPageLayout";
import { useAdLearning } from "@/hooks/growth/learning/useAdLearning";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";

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
