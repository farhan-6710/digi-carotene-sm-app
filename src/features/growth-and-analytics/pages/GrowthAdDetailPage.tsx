import { useMemo, useState } from "react";
import { useParams } from "react-router";

import { GrowthAdDetailBackButton } from "@/features/growth-and-analytics/components/detail/GrowthAdDetailBackButton";
import { GrowthAdProfileCard } from "@/features/growth-and-analytics/components/detail/GrowthAdProfileCard";
import { GrowthDetailHeaderActions } from "@/features/growth-and-analytics/components/detail/GrowthDetailHeaderActions";
import { GrowthDetailNotFound } from "@/features/growth-and-analytics/components/detail/GrowthDetailNotFound";
import { GrowthDetailPager } from "@/features/growth-and-analytics/components/detail/GrowthDetailPager";
import { AdDetailTabs } from "@/features/growth-and-analytics/components/learning/AdDetailTabs";
import { useGrowthAdDetailQuery } from "@/features/growth-and-analytics/hooks/campaigns/useGrowthAdDetailQuery";
import { useGrowthAdEntityBreakdown } from "@/features/growth-and-analytics/hooks/campaigns/useGrowthCampaignDemographicBreakdown";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import type { DemographicBreakdown } from "@/features/growth-and-analytics/types/demographics";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";

export function GrowthAdDetailPage() {
  const { buildAdDetailPath } = useGrowthPaths();
  const { campaignId = "", adsetId = "", adId = "" } = useParams();
  const { accountId, activeAccount } = useGrowthSelectedAdAccount();
  const platform = activeAccount?.platform ?? "meta_ads";
  const [breakdowns, setBreakdowns] = useState<DemographicBreakdown[]>([]);
  const { view, isLoading, error, dateFilterProps, periodLabel, range } =
    useGrowthAdDetailQuery(campaignId, adsetId, adId);
  const breakdownScope = useMemo(
    () => ({ level: "ad" as const, id: adId }),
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
