import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { PageTabs } from "@/components/shared/PageTabs";

// The tabs of one ad
export function AdDetailTabs({ campaignId, adsetId, adId, adAccountId, active }) {
  const { buildAdDetailPath, buildAdLearningPath } = useGrowthPaths();
  const tabs = [
    { id: "overview", label: "Overview", to: buildAdDetailPath(campaignId, adsetId, adId, adAccountId) },
    { id: "learning", label: "Learning", to: buildAdLearningPath(campaignId, adsetId, adId, adAccountId) },
  ];

  return <PageTabs label="Ad sections" items={tabs} activeId={active} />;
}
