import { campaignStructureTabLabel } from "@/constants/growth/learning/campaignDetailTabs";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { UnderlineTabs } from "@/components/shared/UnderlineTabs";

export function CampaignDetailTabs({ campaignId, adAccountId, active }) {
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
