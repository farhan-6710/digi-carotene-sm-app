import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import { UnderlineTabs } from "@/shared/components/UnderlineTabs";

export function AdsetDetailTabs({ campaignId, adsetId, adAccountId, active }) {
  const { buildAdsetDetailPath, buildAdsetLearningPath } = useGrowthPaths();
  const tabs = [
    { id: "overview", label: "Overview", to: buildAdsetDetailPath(campaignId, adsetId, adAccountId) },
    { id: "learning", label: "Learning", to: buildAdsetLearningPath(campaignId, adsetId, adAccountId) },
  ];

  return <UnderlineTabs label="Ad set sections" items={tabs} activeId={active} />;
}
