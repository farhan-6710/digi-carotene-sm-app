import { useLocation, useParams } from "react-router";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { CampaignDetailTabs } from "@/components/growth/learning/CampaignDetailTabs";
import { CampaignTabComingSoon } from "@/components/growth/learning/CampaignTabComingSoon";
import { campaignPlaceholderCopy, resolveCampaignPlaceholderTab } from "@/constants/growth/learning/campaignDetailTabs";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";

// A tab of a campaign that is not built yet: changes, alerts, structure or settings
export function GrowthCampaignTabPlaceholderPage() {
  const { campaignId = "" } = useParams();
  const { pathname } = useLocation();
  const { accountId } = useGrowthSelectedAdAccount();
  const { buildCampaignAnalyticsPath } = useGrowthPaths();
  const tab = resolveCampaignPlaceholderTab(pathname);

  const back = { to: buildCampaignAnalyticsPath(accountId), label: "Back to campaigns" };

  if (!tab) {
    return (
      <PageContent>
        <PageHeader heading="Campaign" back={back} />
        <ErrorBanner message="Unknown campaign tab." />
      </PageContent>
    );
  }

  const copy = campaignPlaceholderCopy(tab);

  return (
    <PageContent>
      <PageHeader
        heading={copy.title.replace(" coming soon", "")}
        description="Placeholder until this campaign tab is built."
        back={back}
      />

      <CampaignDetailTabs campaignId={campaignId} adAccountId={accountId} active={tab} />

      <CampaignTabComingSoon tab={tab} />
    </PageContent>
  );
}
