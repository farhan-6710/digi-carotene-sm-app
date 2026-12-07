import { useState } from "react";
import { useParams } from "react-router";

import { GrowthCampaignDetailBackButton } from "@/features/growth-and-analytics/components/detail/GrowthCampaignDetailBackButton";
import { GrowthCampaignProfileCard } from "@/features/growth-and-analytics/components/detail/GrowthCampaignProfileCard";
import { GrowthDetailHeaderActions } from "@/features/growth-and-analytics/components/detail/GrowthDetailHeaderActions";
import { GrowthDetailNotFound } from "@/features/growth-and-analytics/components/detail/GrowthDetailNotFound";
import { GrowthDetailPager } from "@/features/growth-and-analytics/components/detail/GrowthDetailPager";
import { CampaignDetailTabs } from "@/features/growth-and-analytics/components/learning/CampaignDetailTabs";
import { LearningStaleDataBanner } from "@/features/growth-and-analytics/components/learning/LearningStaleDataBanner";
import { GrowthRefetchButton } from "@/features/growth-and-analytics/components/shared/GrowthRefetchButton";
import { GrowthRefetchModal } from "@/features/growth-and-analytics/components/shared/GrowthRefetchModal";
import { useGrowthCampaignDemographicBreakdown } from "@/features/growth-and-analytics/hooks/campaigns/useGrowthCampaignDemographicBreakdown";
import { useGrowthCampaignDetailQuery } from "@/features/growth-and-analytics/hooks/campaigns/useGrowthCampaignDetailQuery";
import { useAccountRefetch } from "@/features/growth-and-analytics/hooks/shared/useAccountRefetch";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import type { DemographicBreakdown } from "@/features/growth-and-analytics/types/demographics";
import { isSyncStale } from "@/features/growth-and-analytics/utils/shared/isSyncStale";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";

export function GrowthCampaignDetailPage() {
  const { buildCampaignDetailPath } = useGrowthPaths();
  const { campaignId = "" } = useParams();
  const { accountId, activeAccount } = useGrowthSelectedAdAccount();
  const { refetchAd, modalProps } = useAccountRefetch();
  const platform = activeAccount?.platform ?? "meta_ads";
  const [breakdowns, setBreakdowns] = useState<DemographicBreakdown[]>([]);
  const { view, isLoading, error, dateFilterProps, periodLabel, range } =
    useGrowthCampaignDetailQuery(campaignId);
  const {
    view: demographicView,
    isLoading: isDemographicLoading,
    error: demographicError,
  } = useGrowthCampaignDemographicBreakdown(campaignId, range, breakdowns);

  if (isLoading) {
    return (
      <DetailPageLoading
        backButton={<GrowthCampaignDetailBackButton adAccountId={accountId} />}
      />
    );
  }

  if (!view) {
    return (
      <GrowthDetailNotFound
        backButton={<GrowthCampaignDetailBackButton adAccountId={accountId} />}
        entity="campaign"
        message={error ?? "Campaign not found."}
      />
    );
  }

  return (
    <PageContent>
      <PageHeader
        actions={
          <GrowthDetailHeaderActions
            backButton={<GrowthCampaignDetailBackButton adAccountId={accountId} />}
            pager={
              <GrowthDetailPager
                entity="campaign"
                previousHref={view.previousCampaignId ? buildCampaignDetailPath(view.previousCampaignId, accountId) : null}
                nextHref={view.nextCampaignId ? buildCampaignDetailPath(view.nextCampaignId, accountId) : null}
              />
            }
          leading={
              activeAccount ? (
                <GrowthRefetchButton
                  disabled={modalProps.open}
                  onClick={() => void refetchAd(activeAccount)}
                />
              ) : null
          }
            dateFilterProps={dateFilterProps}
          />
        }
      />

      <CampaignDetailTabs
        campaignId={campaignId}
        adAccountId={accountId}
        active="overview"
      />

      <LearningStaleDataBanner
        lastSyncedAt={activeAccount?.lastSyncedAt ?? null}
        isStale={isSyncStale(activeAccount?.lastSyncedAt)}
        onRefetch={
          activeAccount ? () => void refetchAd(activeAccount) : undefined
        }
        refetchDisabled={modalProps.open}
      />

      <GrowthRefetchModal {...modalProps} />

      {error ? <ErrorBanner message={error} /> : null}
      {demographicError ? <ErrorBanner message={demographicError} /> : null}

      <GrowthCampaignProfileCard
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
