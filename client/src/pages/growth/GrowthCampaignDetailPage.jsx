import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { GrowthCampaignDetailBackButton } from "@/components/growth/detail/GrowthCampaignDetailBackButton";
import { GrowthCampaignProfileCard } from "@/components/growth/detail/GrowthCampaignProfileCard";
import { GrowthDetailHeaderActions } from "@/components/growth/detail/GrowthDetailHeaderActions";
import { GrowthDetailError } from "@/components/growth/detail/GrowthDetailError";
import { GrowthDetailPager } from "@/components/growth/detail/GrowthDetailPager";
import { CampaignDetailTabs } from "@/components/growth/learning/CampaignDetailTabs";
import { LearningStaleDataBanner } from "@/components/growth/learning/LearningStaleDataBanner";
import { GrowthRefetchButton } from "@/components/growth/shared/GrowthRefetchButton";
import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";
import { useGrowthCampaignDemographicBreakdown } from "@/hooks/growth/campaigns/useGrowthCampaignDemographicBreakdown";
import { useAccountRefetch } from "@/hooks/growth/shared/useAccountRefetch";
import { useGrowthDateRange } from "@/hooks/growth/shared/useGrowthDateRange";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { isSyncStale } from "@/utils/growth/shared/isSyncStale";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchCampaign } from "@/services/growth/adNumbersService";
import { buildGrowthCampaignDetailView } from "@/utils/growth/campaigns/growthCampaignDetail";

// One campaign, with its numbers in the chosen period
export function GrowthCampaignDetailPage() {
  const { buildCampaignDetailPath } = useGrowthPaths();
  const { campaignId = "" } = useParams();
  const accounts = useGrowthSelectedAdAccount();
  const { accountId, activeAccount } = accounts;
  const { refetchAd, modalProps } = useAccountRefetch();
  const platform = activeAccount?.platform ?? "meta_ads";
  const [breakdowns, setBreakdowns] = useState([]);
  const { range, dateFilterProps, periodLabel } = useGrowthDateRange();

  // Fetch every stored day once. Another period only filters them here
  const query = useQuery({
    queryKey: QUERY_KEYS.CAMPAIGN(accountId, campaignId),
    queryFn: () => fetchCampaign(accountId, campaignId),
    enabled: Boolean(accountId),
  });
  const page = query.data;
  const view = useMemo(
    () => (page && activeAccount ? buildGrowthCampaignDetailView(page, activeAccount, range) : null),
    [page, activeAccount, range],
  );
  const error = accounts.error ?? query.error?.message;
  const retry = accounts.error ? accounts.retry : () => void query.refetch();

  const demographics = useGrowthCampaignDemographicBreakdown(campaignId, range, breakdowns);

  const backButton = <GrowthCampaignDetailBackButton adAccountId={accountId} />;

  if (accounts.isLoading || (accountId && query.isPending)) {
    return <DetailPageLoading backButton={backButton} />;
  }

  if (!view) {
    return (
      <GrowthDetailError
        backButton={backButton}
        entity="campaign"
        message={error ?? "Campaign not found."}
        onRetry={error ? retry : undefined}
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
                entity="campaign"
                previousHref={page.previous_id ? buildCampaignDetailPath(page.previous_id, accountId) : null}
                nextHref={page.next_id ? buildCampaignDetailPath(page.next_id, accountId) : null}
              />
            }
            leading={<GrowthRefetchButton disabled={modalProps.open} onClick={() => void refetchAd(activeAccount)} />}
            dateFilterProps={dateFilterProps}
          />
        }
      />

      <CampaignDetailTabs campaignId={campaignId} adAccountId={accountId} active="overview" />

      <LearningStaleDataBanner
        lastSyncedAt={activeAccount.last_synced_at}
        isStale={isSyncStale(activeAccount.last_synced_at)}
        onRefetch={() => void refetchAd(activeAccount)}
        refetchDisabled={modalProps.open}
      />

      <GrowthRefetchModal {...modalProps} />

      {error ? <ErrorBanner message={error} onRetry={retry} /> : null}
      {demographics.error ? <ErrorBanner message={demographics.error} /> : null}

      <GrowthCampaignProfileCard
        view={view}
        adAccountId={accountId}
        platform={platform}
        periodLabel={periodLabel}
        breakdowns={breakdowns}
        onBreakdownsChange={setBreakdowns}
        demographicView={demographics.view}
        isDemographicLoading={demographics.isLoading}
      />
    </PageContent>
  );
}
