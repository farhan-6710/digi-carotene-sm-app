import { useParams } from "react-router";

import { AdsetDetailTabs } from "@/components/growth/learning/AdsetDetailTabs";
import { LearningPageLayout } from "@/components/growth/learning/LearningPageLayout";
import { useLearning } from "@/hooks/growth/learning/useLearning";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";

export function GrowthAdsetLearningPage() {
  const { campaignId = "", adsetId = "" } = useParams();
  const { accountId, activeAccount } = useGrowthSelectedAdAccount();
  const { buildAdsetDetailPath } = useGrowthPaths();
  const { benchmark, ...learning } = useLearning("adset", campaignId, adsetId);
  const entityLabel = activeAccount?.platform === "google_ads" ? "ad group" : "ad set";

  return (
    <LearningPageLayout
      learning={learning}
      benchmark={benchmark}
      tabs={<AdsetDetailTabs campaignId={campaignId} adsetId={adsetId} adAccountId={accountId} active="learning" />}
      backPath={buildAdsetDetailPath(campaignId, adsetId, accountId)}
      backLabel={`Back to ${entityLabel}`}
      notFoundMessage={`No daily metrics for this ${entityLabel} yet.`}
      detail="Learning"
    />
  );
}
