import { useParams } from "react-router";

import { AdsetDetailTabs } from "@/components/growth/learning/AdsetDetailTabs";
import { LearningPageLayout } from "@/components/growth/learning/LearningPageLayout";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";

// The learning tab of one ad set, or of a Google ad group
export function GrowthAdsetLearningPage() {
  const { campaignId = "", adsetId = "" } = useParams();
  const { accountId, activeAccount } = useGrowthSelectedAdAccount();
  const { buildAdsetDetailPath } = useGrowthPaths();
  const itemLabel = activeAccount?.platform === "google_ads" ? "ad group" : "ad set";

  return (
    <LearningPageLayout
      level="adset"
      itemId={adsetId}
      tabs={<AdsetDetailTabs campaignId={campaignId} adsetId={adsetId} adAccountId={accountId} active="learning" />}
      backPath={buildAdsetDetailPath(campaignId, adsetId, accountId)}
      backLabel={`Back to ${itemLabel}`}
      notFoundMessage={`No daily metrics for this ${itemLabel} yet.`}
    />
  );
}
