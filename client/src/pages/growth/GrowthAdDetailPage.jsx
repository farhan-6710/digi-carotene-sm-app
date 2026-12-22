import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { GrowthAdDetailBackButton } from "@/components/growth/detail/GrowthAdDetailBackButton";
import { GrowthAdProfileCard } from "@/components/growth/detail/GrowthAdProfileCard";
import { GrowthDetailHeaderActions } from "@/components/growth/detail/GrowthDetailHeaderActions";
import { GrowthDetailError } from "@/components/growth/detail/GrowthDetailError";
import { GrowthDetailPager } from "@/components/growth/detail/GrowthDetailPager";
import { AdDetailTabs } from "@/components/growth/learning/AdDetailTabs";
import { useGrowthAdEntityBreakdown } from "@/hooks/growth/campaigns/useGrowthCampaignDemographicBreakdown";
import { useGrowthDateRange } from "@/hooks/growth/shared/useGrowthDateRange";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchAd } from "@/services/growth/adNumbersService";
import { buildGrowthAdDetailView } from "@/utils/growth/campaigns/growthAdsetDetail";

// One ad, with its numbers in the chosen period
export function GrowthAdDetailPage() {
  const { buildAdDetailPath } = useGrowthPaths();
  const { campaignId = "", adsetId = "", adId = "" } = useParams();
  const accounts = useGrowthSelectedAdAccount();
  const { accountId, activeAccount } = accounts;
  const platform = activeAccount?.platform ?? "meta_ads";
  const [breakdowns, setBreakdowns] = useState([]);
  const { range, dateFilterProps, periodLabel } = useGrowthDateRange();

  // Fetch every stored day once. Another period only filters them here
  const query = useQuery({
    queryKey: QUERY_KEYS.AD(accountId, adId),
    queryFn: () => fetchAd(accountId, adId),
    enabled: Boolean(accountId),
  });
  const page = query.data;
  const view = useMemo(
    () => (page && activeAccount ? buildGrowthAdDetailView(page, activeAccount, range) : null),
    [page, activeAccount, range],
  );
  const error = accounts.error ?? query.error?.message;
  const retry = accounts.error ? accounts.retry : () => void query.refetch();

  const breakdownScope = useMemo(
    () => ({ level: "ad", id: adId }),
    [adId],
  );
  const demographics = useGrowthAdEntityBreakdown(breakdownScope, range, breakdowns);

  const backButton = (
    <GrowthAdDetailBackButton
      campaignId={campaignId}
      adsetId={adsetId}
      adAccountId={accountId}
      platform={platform}
    />
  );

  if (accounts.isLoading || (accountId && query.isPending)) {
    return <DetailPageLoading backButton={backButton} />;
  }

  if (!view) {
    return (
      <GrowthDetailError
        backButton={backButton}
        entity="ad"
        message={error ?? "Ad not found."}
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
              entity="ad"
              previousHref={page.previous_id ? buildAdDetailPath(campaignId, adsetId, page.previous_id, accountId) : null}
              nextHref={page.next_id ? buildAdDetailPath(campaignId, adsetId, page.next_id, accountId) : null}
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

      {error ? <ErrorBanner message={error} onRetry={retry} /> : null}
      {demographics.error ? <ErrorBanner message={demographics.error} /> : null}

      <GrowthAdProfileCard
        view={view}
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
