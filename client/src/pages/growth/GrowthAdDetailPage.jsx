import { useMemo, useState } from "react";
import { useParams } from "react-router";

import { GrowthAdDetailBackButton } from "@/components/growth/detail/GrowthAdDetailBackButton";
import { GrowthAdProfileCard } from "@/components/growth/detail/GrowthAdProfileCard";
import { GrowthDetailHeaderActions } from "@/components/growth/detail/GrowthDetailHeaderActions";
import { GrowthDetailNotFound } from "@/components/growth/detail/GrowthDetailNotFound";
import { GrowthDetailPager } from "@/components/growth/detail/GrowthDetailPager";
import { AdDetailTabs } from "@/components/growth/learning/AdDetailTabs";
import { useGrowthAdDetailQuery } from "@/hooks/growth/campaigns/useGrowthAdDetailQuery";
import { useGrowthAdEntityBreakdown } from "@/hooks/growth/campaigns/useGrowthCampaignDemographicBreakdown";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";

export function GrowthAdDetailPage() {
  const { buildAdDetailPath } = useGrowthPaths();
  const { campaignId = "", adsetId = "", adId = "" } = useParams();
  const { accountId, activeAccount } = useGrowthSelectedAdAccount();
  const platform = activeAccount?.platform ?? "meta_ads";
  const [breakdowns, setBreakdowns] = useState([]);
  const { view, isLoading, error, dateFilterProps, periodLabel, range } =
    useGrowthAdDetailQuery(campaignId, adsetId, adId);
  const breakdownScope = useMemo(
    () => ({ level: "ad", id: adId }),
    [adId],
  );
  const {
    view: demographicView,
    isLoading: isDemographicLoading,
    error: demographicError,
  } = useGrowthAdEntityBreakdown(breakdownScope, range, breakdowns);

  const backButton = (
    <GrowthAdDetailBackButton
      campaignId={campaignId}
      adsetId={adsetId}
      adAccountId={accountId}
      platform={platform}
    />
  );

  if (isLoading) {
    return (
      <DetailPageLoading
        backButton={backButton}
      />
    );
  }

  if (!view) {
    return (
      <GrowthDetailNotFound
        backButton={backButton}
        entity="ad"
        message={error ?? "Ad not found."}
      />
    );
  }

  return (
    <PageContent>
      <PageHeader
        actions={
          <GrowthDetailHeaderActions
            backButton={backButton}
            pager={
              <GrowthDetailPager
              entity="ad"
              previousHref={view.previousAdId ? buildAdDetailPath(campaignId, adsetId, view.previousAdId, accountId) : null}
              nextHref={view.nextAdId ? buildAdDetailPath(campaignId, adsetId, view.nextAdId, accountId) : null}
              />
            }
            dateFilterProps={dateFilterProps}
          />
        }
      />

      <AdDetailTabs
        campaignId={campaignId}
        adsetId={adsetId}
        adId={adId}
        adAccountId={accountId}
        active="overview"
      />

      {error ? <ErrorBanner message={error} /> : null}
      {demographicError ? <ErrorBanner message={demographicError} /> : null}

      <GrowthAdProfileCard
        view={view}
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
