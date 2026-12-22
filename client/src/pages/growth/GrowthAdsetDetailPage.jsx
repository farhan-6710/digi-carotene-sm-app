import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { GrowthAdsetProfileCard } from "@/components/growth/detail/GrowthAdsetProfileCard";
import { GrowthDetailHeaderActions } from "@/components/growth/detail/GrowthDetailHeaderActions";
import { GrowthDetailError } from "@/components/growth/detail/GrowthDetailError";
import { GrowthDetailPager } from "@/components/growth/detail/GrowthDetailPager";
import { AdsetDetailTabs } from "@/components/growth/learning/AdsetDetailTabs";
import { useGrowthAdEntityBreakdown } from "@/hooks/growth/campaigns/useGrowthCampaignDemographicBreakdown";
import { useGrowthDateRange } from "@/hooks/growth/shared/useGrowthDateRange";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchAdset } from "@/services/growth/adNumbersService";
import { buildGrowthAdsetDetailView } from "@/utils/growth/campaigns/growthAdsetDetail";

// One ad set, with its numbers in the chosen period
export function GrowthAdsetDetailPage() {
  const { buildAdsetDetailPath, buildCampaignDetailPath } = useGrowthPaths();
  const { campaignId = "", adsetId = "" } = useParams();
  const accounts = useGrowthSelectedAdAccount();
  const { accountId, activeAccount } = accounts;
  const platform = activeAccount?.platform ?? "meta_ads";
  const [breakdowns, setBreakdowns] = useState([]);
  const { range, dateFilterProps, periodLabel } = useGrowthDateRange();

  // Fetch every stored day once. Another period only filters them here
  const query = useQuery({
    queryKey: QUERY_KEYS.ADSET(accountId, adsetId),
    queryFn: () => fetchAdset(accountId, adsetId),
    enabled: Boolean(accountId),
  });
  const page = query.data;
  const view = useMemo(
    () => (page && activeAccount ? buildGrowthAdsetDetailView(page, activeAccount, range) : null),
    [page, activeAccount, range],
  );
  const error = accounts.error ?? query.error?.message;
  const retry = accounts.error ? accounts.retry : () => void query.refetch();

  const breakdownScope = useMemo(
    () => ({ level: "adset", id: adsetId }),
    [adsetId],
  );
  const demographics = useGrowthAdEntityBreakdown(breakdownScope, range, breakdowns);

  const backButton = (
    <BackLinkButton to={buildCampaignDetailPath(campaignId, accountId)} label="Back to campaign" />
  );

  if (accounts.isLoading || (accountId && query.isPending)) {
    return <DetailPageLoading backButton={backButton} />;
  }

  if (!view) {
    return (
      <GrowthDetailError
        backButton={backButton}
        entity={platform === "google_ads" ? "ad group" : "ad set"}
        message={error ?? (platform === "google_ads" ? "Ad group not found." : "Ad set not found.")}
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
                entity={platform === "google_ads" ? "ad group" : "ad set"}
                previousHref={page.previous_id ? buildAdsetDetailPath(campaignId, page.previous_id, accountId) : null}
                nextHref={page.next_id ? buildAdsetDetailPath(campaignId, page.next_id, accountId) : null}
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

      {error ? <ErrorBanner message={error} onRetry={retry} /> : null}
      {demographics.error ? <ErrorBanner message={demographics.error} /> : null}

      <GrowthAdsetProfileCard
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
