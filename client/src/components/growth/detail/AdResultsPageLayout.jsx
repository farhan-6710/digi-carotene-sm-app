import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { AdItemHeader } from "@/components/growth/detail/AdItemHeader";
import { AdItemHero } from "@/components/growth/detail/AdItemHero";
import { AdItemResults } from "@/components/growth/detail/AdItemResults";
import { GrowthDetailError } from "@/components/growth/detail/GrowthDetailError";
import { GrowthDetailPager } from "@/components/growth/detail/GrowthDetailPager";
import { PageContent } from "@/components/layout/PageContent";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAdItemPaths } from "@/hooks/growth/campaigns/useAdItemPaths";
import { useGrowthDateRange } from "@/hooks/growth/shared/useGrowthDateRange";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { fetchAd, fetchAdset, fetchCampaign } from "@/services/growth/adNumbersService";
import { buildGrowthAdDetailView, buildGrowthAdsetDetailView } from "@/utils/growth/campaigns/growthAdsetDetail";
import { buildGrowthCampaignDetailView } from "@/utils/growth/campaigns/growthCampaignDetail";

const LEVELS = {
  campaign: { queryKey: QUERY_KEYS.CAMPAIGN, fetchItem: fetchCampaign, buildView: buildGrowthCampaignDetailView },
  adset: { queryKey: QUERY_KEYS.ADSET, fetchItem: fetchAdset, buildView: buildGrowthAdsetDetailView },
  ad: { queryKey: QUERY_KEYS.AD, fetchItem: fetchAd, buildView: buildGrowthAdDetailView },
};

// The Overview tab of one campaign, ad set or ad, with its numbers in the chosen period. `level` says which
export function AdResultsPageLayout({ level }) {
  const { queryKey, fetchItem, buildView } = LEVELS[level];
  const accounts = useGrowthSelectedAdAccount();
  const { accountId, activeAccount } = accounts;
  const itemPaths = useAdItemPaths(level);
  const { itemId, label, back } = itemPaths;
  const { range, periodProps, periodLabel } = useGrowthDateRange();

  // Fetch every stored day once. Another period only filters them here
  const query = useQuery({
    queryKey: queryKey(accountId, itemId),
    queryFn: () => fetchItem(accountId, itemId),
    enabled: Boolean(accountId),
  });
  const page = query.data;
  const view = useMemo(
    () => (page && activeAccount ? buildView(page, activeAccount, range) : null),
    [page, activeAccount, range, buildView],
  );
  const error = accounts.error ?? query.error?.message;
  const retry = accounts.error ? accounts.retry : () => void query.refetch();

  if (accounts.isLoading || (accountId && query.isPending)) return <DetailPageSkeleton back={back} />;
  if (!view) {
    return (
      <GrowthDetailError
        back={back}
        entity={label.charAt(0).toUpperCase() + label.slice(1)}
        message={error ?? `This ${label} was not found.`}
        onRetry={error ? retry : undefined}
      />
    );
  }

  return (
    <PageContent className="space-y-5">
      <AdItemHeader name={view.name} itemPaths={itemPaths} activeTab="overview" account={activeAccount} />

      <FadeIn kind="heading" className="flex items-center justify-between gap-2">
        <PeriodPicker {...periodProps} size="default" />
        <div className="flex gap-2">
          <GrowthDetailPager
            entity={label}
            previousHref={page.previous_id ? itemPaths.buildSiblingPath(page.previous_id) : null}
            nextHref={page.next_id ? itemPaths.buildSiblingPath(page.next_id) : null}
          />
        </div>
      </FadeIn>

      {error ? <ErrorBanner message={error} onRetry={retry} /> : null}

      <AdItemHero
        key={`hero ${itemId}`}
        level={level}
        itemId={itemId}
        view={view}
        account={activeAccount}
        periodLabel={periodLabel}
        learningPath={itemPaths.learningPath}
      />
      <AdItemResults
        key={itemId}
        level={level}
        itemId={itemId}
        view={view}
        range={range}
        adAccountId={accountId}
        isGoogle={activeAccount.platform === "google_ads"}
      />
    </PageContent>
  );
}
