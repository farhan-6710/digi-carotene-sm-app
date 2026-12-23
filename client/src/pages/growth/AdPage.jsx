import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { GrowthAdProfileCard } from "@/components/growth/detail/GrowthAdProfileCard";
import { GrowthDetailError } from "@/components/growth/detail/GrowthDetailError";
import { GrowthDetailPager } from "@/components/growth/detail/GrowthDetailPager";
import { AdDetailTabs } from "@/components/growth/learning/AdDetailTabs";
import { useAdBreakdown } from "@/hooks/growth/campaigns/useAdBreakdown";
import { useGrowthDateRange } from "@/hooks/growth/shared/useGrowthDateRange";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchAd } from "@/services/growth/adNumbersService";
import { buildGrowthAdDetailView } from "@/utils/growth/campaigns/growthAdsetDetail";

// One ad, with its numbers in the chosen period
export function AdPage() {
  const { buildAdDetailPath, buildAdsetDetailPath } = useGrowthPaths();
  const { campaignId = "", adsetId = "", adId = "" } = useParams();
  const accounts = useGrowthSelectedAdAccount();
  const { accountId, activeAccount } = accounts;
  const platform = activeAccount?.platform ?? "meta_ads";
  const [breakdowns, setBreakdowns] = useState([]);
  const { range, periodProps, periodLabel } = useGrowthDateRange();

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

  const breakdownNumbers = useAdBreakdown("ad", adId, range, breakdowns);

  const back = {
    to: buildAdsetDetailPath(campaignId, adsetId, accountId),
    label: platform === "google_ads" ? "Back to ad group" : "Back to ad set",
  };

  if (accounts.isLoading || (accountId && query.isPending)) {
    return <DetailPageSkeleton back={back} />;
  }

  if (!view) {
    return (
      <GrowthDetailError
        back={back}
        entity="Ad"
        message={error ?? "Ad not found."}
        onRetry={error ? retry : undefined}
      />
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={view.ad_name}
        back={back}
        actions={
          <>
            <GrowthDetailPager
              entity="ad"
              previousHref={
                page.previous_id ? buildAdDetailPath(campaignId, adsetId, page.previous_id, accountId) : null
              }
              nextHref={page.next_id ? buildAdDetailPath(campaignId, adsetId, page.next_id, accountId) : null}
            />
            <PeriodPicker {...periodProps} size="default" />
          </>
        }
      />

      <AdDetailTabs campaignId={campaignId} adsetId={adsetId} adId={adId} adAccountId={accountId} active="overview" />

      {error ? <ErrorBanner message={error} onRetry={retry} /> : null}
      {breakdownNumbers.error ? (
        <ErrorBanner message={breakdownNumbers.error} onRetry={breakdownNumbers.retry} />
      ) : null}

      <GrowthAdProfileCard
        view={view}
        platform={platform}
        periodLabel={periodLabel}
        breakdowns={breakdowns}
        onBreakdownsChange={setBreakdowns}
        breakdownNumbers={breakdownNumbers}
      />
    </PageContent>
  );
}
