import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { GrowthAdsetProfileCard } from "@/components/growth/detail/GrowthAdsetProfileCard";
import { GrowthDetailError } from "@/components/growth/detail/GrowthDetailError";
import { GrowthDetailPager } from "@/components/growth/detail/GrowthDetailPager";
import { AdsetDetailTabs } from "@/components/growth/learning/AdsetDetailTabs";
import { useAdBreakdown } from "@/hooks/growth/campaigns/useAdBreakdown";
import { useGrowthDateRange } from "@/hooks/growth/shared/useGrowthDateRange";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchAdset } from "@/services/growth/adNumbersService";
import { buildGrowthAdsetDetailView } from "@/utils/growth/campaigns/growthAdsetDetail";

// One ad set, with its numbers in the chosen period
export function AdsetPage() {
  const { buildAdsetDetailPath, buildCampaignDetailPath } = useGrowthPaths();
  const { campaignId = "", adsetId = "" } = useParams();
  const accounts = useGrowthSelectedAdAccount();
  const { accountId, activeAccount } = accounts;
  const platform = activeAccount?.platform ?? "meta_ads";
  const [breakdowns, setBreakdowns] = useState([]);
  const { range, periodProps, periodLabel } = useGrowthDateRange();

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

  const breakdownNumbers = useAdBreakdown("adset", adsetId, range, breakdowns);

  const back = { to: buildCampaignDetailPath(campaignId, accountId), label: "Back to campaign" };

  if (accounts.isLoading || (accountId && query.isPending)) {
    return <DetailPageSkeleton back={back} />;
  }

  if (!view) {
    return (
      <GrowthDetailError
        back={back}
        entity={platform === "google_ads" ? "Ad group" : "Ad set"}
        message={error ?? (platform === "google_ads" ? "Ad group not found." : "Ad set not found.")}
        onRetry={error ? retry : undefined}
      />
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={view.adset_name}
        back={back}
        actions={
          <>
            <GrowthDetailPager
              entity={platform === "google_ads" ? "ad group" : "ad set"}
              previousHref={page.previous_id ? buildAdsetDetailPath(campaignId, page.previous_id, accountId) : null}
              nextHref={page.next_id ? buildAdsetDetailPath(campaignId, page.next_id, accountId) : null}
            />
            <PeriodPicker {...periodProps} size="default" />
          </>
        }
      />

      <AdsetDetailTabs campaignId={campaignId} adsetId={adsetId} adAccountId={accountId} active="overview" />

      {error ? <ErrorBanner message={error} onRetry={retry} /> : null}
      {breakdownNumbers.error ? (
        <ErrorBanner message={breakdownNumbers.error} onRetry={breakdownNumbers.retry} />
      ) : null}

      <GrowthAdsetProfileCard
        view={view}
        adAccountId={accountId}
        platform={platform}
        periodLabel={periodLabel}
        breakdowns={breakdowns}
        onBreakdownsChange={setBreakdowns}
        breakdownNumbers={breakdownNumbers}
      />
    </PageContent>
  );
}
