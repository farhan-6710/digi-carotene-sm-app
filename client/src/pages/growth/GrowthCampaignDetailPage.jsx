import { useState } from "react";
import { useParams } from "react-router";

import { GrowthCampaignDetailBackButton } from "@/components/growth/detail/GrowthCampaignDetailBackButton";
import { GrowthCampaignProfileCard } from "@/components/growth/detail/GrowthCampaignProfileCard";
import { GrowthDetailHeaderActions } from "@/components/growth/detail/GrowthDetailHeaderActions";
import { GrowthDetailNotFound } from "@/components/growth/detail/GrowthDetailNotFound";
import { GrowthDetailPager } from "@/components/growth/detail/GrowthDetailPager";
import { CampaignDetailTabs } from "@/components/growth/learning/CampaignDetailTabs";
import { LearningStaleDataBanner } from "@/components/growth/learning/LearningStaleDataBanner";
import { GrowthRefetchButton } from "@/components/growth/shared/GrowthRefetchButton";
import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";
import { useGrowthCampaignDemographicBreakdown } from "@/hooks/growth/campaigns/useGrowthCampaignDemographicBreakdown";
import { useGrowthCampaignDetailQuery } from "@/hooks/growth/campaigns/useGrowthCampaignDetailQuery";
import { useAccountRefetch } from "@/hooks/growth/shared/useAccountRefetch";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { isSyncStale } from "@/utils/growth/shared/isSyncStale";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";

export function GrowthCampaignDetailPage() {
  const { buildCampaignDetailPath } = useGrowthPaths();
  const { campaignId = "" } = useParams();
  const { accountId, activeAccount } = useGrowthSelectedAdAccount();
  const { refetchAd, modalProps } = useAccountRefetch();
  const platform = activeAccount?.platform ?? "meta_ads";
  const [breakdowns, setBreakdowns] = useState([]);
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
