import { campaignStructureTabLabel } from "@/constants/growth/learning/campaignDetailTabs";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { PageTabs } from "@/components/shared/PageTabs";

// The tabs of one campaign
export function CampaignDetailTabs({ campaignId, adAccountId, active }) {
  const paths = useGrowthPaths();
  const { activeAccount } = useGrowthSelectedAdAccount();
  const platform = activeAccount?.platform ?? "meta_ads";

  const tabs = [
    { id: "overview", label: "Overview", to: paths.buildCampaignDetailPath(campaignId, adAccountId) },
    { id: "learning", label: "Learning", to: paths.buildCampaignTabPath(campaignId, "learning", adAccountId) },
    { id: "changes", label: "Changes", to: paths.buildCampaignTabPath(campaignId, "changes", adAccountId) },
    { id: "alerts", label: "Alerts", to: paths.buildCampaignTabPath(campaignId, "alerts", adAccountId) },
    { id: "structure", label: campaignStructureTabLabel(platform), to: paths.buildCampaignTabPath(campaignId, "structure", adAccountId) },
    { id: "settings", label: "Settings", to: paths.buildCampaignTabPath(campaignId, "settings", adAccountId) },
  ];

  return <PageTabs label="Campaign sections" items={tabs} activeId={active} />;
}
