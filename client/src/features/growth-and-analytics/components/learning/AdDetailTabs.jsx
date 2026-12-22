import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import { UnderlineTabs } from "@/shared/components/UnderlineTabs";

export function AdDetailTabs({ campaignId, adsetId, adId, adAccountId, active }) {
  const { buildAdDetailPath, buildAdLearningPath } = useGrowthPaths();
  const tabs = [
    { id: "overview", label: "Overview", to: buildAdDetailPath(campaignId, adsetId, adId, adAccountId) },
    { id: "learning", label: "Learning", to: buildAdLearningPath(campaignId, adsetId, adId, adAccountId) },
  ];

  return <UnderlineTabs label="Ad sections" items={tabs} activeId={active} />;
}
