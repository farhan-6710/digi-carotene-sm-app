import { useMemo, useState } from "react";
import { useParams } from "react-router";

import { GrowthAdsetProfileCard } from "@/features/growth-and-analytics/components/detail/GrowthAdsetProfileCard";
import { GrowthDetailHeaderActions } from "@/features/growth-and-analytics/components/detail/GrowthDetailHeaderActions";
import { GrowthDetailNotFound } from "@/features/growth-and-analytics/components/detail/GrowthDetailNotFound";
import { GrowthDetailPager } from "@/features/growth-and-analytics/components/detail/GrowthDetailPager";
import { AdsetDetailTabs } from "@/features/growth-and-analytics/components/learning/AdsetDetailTabs";
import { useGrowthAdsetDetailQuery } from "@/features/growth-and-analytics/hooks/campaigns/useGrowthAdsetDetailQuery";
import { useGrowthAdEntityBreakdown } from "@/features/growth-and-analytics/hooks/campaigns/useGrowthCampaignDemographicBreakdown";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import type { DemographicBreakdown } from "@/features/growth-and-analytics/types/demographics";
import { BackLinkButton } from "@/shared/components/BackLinkButton";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";

function GrowthAdsetDetailBackButton({
  campaignId,
  adAccountId,
}: {
  campaignId: string;
  adAccountId: string;
}) {
  const { buildCampaignDetailPath } = useGrowthPaths();

  return (
    <BackLinkButton to={buildCampaignDetailPath(campaignId, adAccountId)} label="Back to campaign" />
  );
}

export function GrowthAdsetDetailPage() {
  const { buildAdsetDetailPath } = useGrowthPaths();
  const { campaignId = "", adsetId = "" } = useParams();
  const { accountId, activeAccount } = useGrowthSelectedAdAccount();
  const platform = activeAccount?.platform ?? "meta_ads";
  const [breakdowns, setBreakdowns] = useState<DemographicBreakdown[]>([]);
  const { view, isLoading, error, dateFilterProps, periodLabel, range } =
    useGrowthAdsetDetailQuery(campaignId, adsetId);
  const breakdownScope = useMemo(
    () => ({ level: "adset" as const, id: adsetId }),
    [adsetId],
  );
  const {
    view: demographicView,
    isLoading: isDemographicLoading,
    error: demographicError,
  } = useGrowthAdEntityBreakdown(breakdownScope, range, breakdowns);

  if (isLoading) {
    return (
      <DetailPageLoading
        backButton={
          <GrowthAdsetDetailBackButton campaignId={campaignId} adAccountId={accountId} />
        }
      />
    );
  }

  if (!view) {
    return (
      <GrowthDetailNotFound
        backButton={<GrowthAdsetDetailBackButton campaignId={campaignId} adAccountId={accountId} />}
        entity={platform === "google_ads" ? "ad group" : "ad set"}
        message={error ?? (platform === "google_ads" ? "Ad group not found." : "Ad set not found.")}
      />
    );
  }

  return (
    <PageContent>
      <PageHeader
        actions={
          <GrowthDetailHeaderActions
            backButton={<GrowthAdsetDetailBackButton campaignId={campaignId} adAccountId={accountId} />}
            pager={
              <GrowthDetailPager
                entity={platform === "google_ads" ? "ad group" : "ad set"}
                previousHref={view.previousAdsetId ? buildAdsetDetailPath(campaignId, view.previousAdsetId, accountId) : null}
                nextHref={view.nextAdsetId ? buildAdsetDetailPath(campaignId, view.nextAdsetId, accountId) : null}
              />
            }
            dateFilterProps={dateFilterProps}
          />
        }
      />

      <AdsetDetailTabs
        campaignId={campaignId}
        adsetId={adsetId}
        adAccountId={accountId}
        active="overview"
      />

      {error ? <ErrorBanner message={error} /> : null}
      {demographicError ? <ErrorBanner message={demographicError} /> : null}

      <GrowthAdsetProfileCard
        view={view}
        adAccountId={accountId}
        platform={platform}
        periodLabel={periodLabel}
        breakdowns={breakdowns}
        onBreakdownsChange={setBreakdowns}
        demographicView={demographicView}
        isDemographicLoading={isDemographicLoading}
      />
    </PageContent>
  );
}
