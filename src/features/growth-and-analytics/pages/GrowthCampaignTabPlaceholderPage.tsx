import { useLocation, useParams } from "react-router";

import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { CampaignDetailTabs } from "@/features/growth-and-analytics/components/learning/CampaignDetailTabs";
import { CampaignTabComingSoon } from "@/features/growth-and-analytics/components/learning/CampaignTabComingSoon";
import {
  campaignPlaceholderCopy,
  resolveCampaignPlaceholderTab,
} from "@/features/growth-and-analytics/constants/learning/campaignDetailTabs";
import { GROWTH_AD_ACCOUNT_PARAM } from "@/features/growth-and-analytics/constants/shared/growthUrlParams";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import { BackLinkButton } from "@/shared/components/BackLinkButton";

export function GrowthCampaignTabPlaceholderPage() {
  const { campaignId = "" } = useParams();
  const { pathname } = useLocation();
  const { accountId } = useGrowthSelectedAdAccount();
  const { campaignAnalyticsPath } = useGrowthPaths();
  const tab = resolveCampaignPlaceholderTab(pathname);

  const backPath = accountId
    ? `${campaignAnalyticsPath}?${GROWTH_AD_ACCOUNT_PARAM}=${accountId}`
    : campaignAnalyticsPath;

  if (!tab) {
    return (
      <section className="space-y-4">
        <PageHeader
          actions={
            <BackLinkButton to={backPath} label="Back to campaigns" />
          }
        />
        <ErrorBanner message="Unknown campaign tab." />
      </section>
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
