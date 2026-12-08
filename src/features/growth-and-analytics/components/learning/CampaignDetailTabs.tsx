import { campaignStructureTabLabel } from "@/features/growth-and-analytics/constants/learning/campaignDetailTabs";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import type { CampaignDetailTabsProps } from "@/features/growth-and-analytics/types/learningComponents";
import { UnderlineTabs } from "@/shared/components/UnderlineTabs";

export function CampaignDetailTabs({ campaignId, adAccountId, active }: CampaignDetailTabsProps) {
  const paths = useGrowthPaths();
  const { activeAccount } = useGrowthSelectedAdAccount();
  const platform = activeAccount?.platform ?? "meta_ads";

  const tabs = [
    { id: "overview", label: "Overview", to: paths.buildCampaignDetailPath(campaignId, adAccountId) },
    { id: "learning", label: "Learning", to: paths.buildCampaignLearningPath(campaignId, adAccountId) },
    { id: "changes", label: "Changes", to: paths.buildCampaignChangesPath(campaignId, adAccountId) },
    { id: "alerts", label: "Alerts", to: paths.buildCampaignAlertsPath(campaignId, adAccountId) },
    { id: "structure", label: campaignStructureTabLabel(platform), to: paths.buildCampaignStructurePath(campaignId, adAccountId) },
    { id: "settings", label: "Settings", to: paths.buildCampaignSettingsPath(campaignId, adAccountId) },
  ];

  return <UnderlineTabs label="Campaign sections" items={tabs} activeId={active} />;
}
