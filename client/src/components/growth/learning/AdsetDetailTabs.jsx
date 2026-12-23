import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { UnderlineTabs } from "@/components/shared/UnderlineTabs";

// The tabs of one ad set
export function AdsetDetailTabs({ campaignId, adsetId, adAccountId, active }) {
  const { buildAdsetDetailPath, buildAdsetLearningPath } = useGrowthPaths();
  const tabs = [
    { id: "overview", label: "Overview", to: buildAdsetDetailPath(campaignId, adsetId, adAccountId) },
    { id: "learning", label: "Learning", to: buildAdsetLearningPath(campaignId, adsetId, adAccountId) },
  ];

  return <UnderlineTabs label="Ad set sections" items={tabs} activeId={active} />;
}
