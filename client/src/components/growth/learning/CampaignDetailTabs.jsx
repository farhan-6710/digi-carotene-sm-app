import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { PageTabs } from "@/components/shared/PageTabs";

// The tabs of one campaign
export function CampaignDetailTabs({ campaignId, adAccountId, active }) {
  const { buildCampaignDetailPath, buildCampaignLearningPath } = useGrowthPaths();
  const tabs = [
    { id: "overview", label: "Overview", to: buildCampaignDetailPath(campaignId, adAccountId) },
    { id: "learning", label: "Learning", to: buildCampaignLearningPath(campaignId, adAccountId) },
  ];

  return <PageTabs label="Campaign sections" items={tabs} activeId={active} />;
}
