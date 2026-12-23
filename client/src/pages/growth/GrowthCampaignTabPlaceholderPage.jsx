import { useLocation, useParams } from "react-router";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { CampaignDetailTabs } from "@/components/growth/learning/CampaignDetailTabs";
import { CampaignTabComingSoon } from "@/components/growth/learning/CampaignTabComingSoon";
import { campaignPlaceholderCopy, resolveCampaignPlaceholderTab } from "@/constants/growth/learning/campaignDetailTabs";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { BackLinkButton } from "@/components/shared/BackLinkButton";

// A tab of a campaign that is not built yet: changes, alerts, structure or settings
export function GrowthCampaignTabPlaceholderPage() {
  const { campaignId = "" } = useParams();
  const { pathname } = useLocation();
  const { accountId } = useGrowthSelectedAdAccount();
  const { buildCampaignAnalyticsPath } = useGrowthPaths();
  const tab = resolveCampaignPlaceholderTab(pathname);

  const backPath = buildCampaignAnalyticsPath(accountId);

  if (!tab) {
    return (
      <PageContent>
        <PageHeader
          actions={
            <BackLinkButton to={backPath} label="Back to campaigns" />
          }
        />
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
        actions={
          <BackLinkButton to={backPath} label="Back" />
        }
      />

      <CampaignDetailTabs
        campaignId={campaignId}
        adAccountId={accountId}
        active={tab}
      />

      <CampaignTabComingSoon tab={tab} />
    </PageContent>
  );
}
