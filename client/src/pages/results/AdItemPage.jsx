import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { AdItemHeader } from "@/components/results/campaigns/AdItemHeader";
import { AdItemHero } from "@/components/results/campaigns/AdItemHero";
import { AdItemResults } from "@/components/results/campaigns/AdItemResults";
import { ItemNotLoaded } from "@/components/results/shared/ItemNotLoaded";
import { PreviousNextButtons } from "@/components/results/shared/PreviousNextButtons";
import { PageContent } from "@/components/layout/PageContent";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAdItemPaths } from "@/hooks/results/campaigns/useAdItemPaths";
import { useResultsPeriod } from "@/hooks/results/shared/useResultsPeriod";
import { useSelectedAdAccount } from "@/hooks/results/shared/useSelectedAdAccount";
import { fetchAd, fetchAdset, fetchCampaign } from "@/services/results/adNumbersService";
import { buildAdView, buildAdsetView, buildCampaignView } from "@/utils/results/campaigns/adItemView";

const LEVELS = {
  campaign: { queryKey: QUERY_KEYS.CAMPAIGN, fetchItem: fetchCampaign, buildView: buildCampaignView },
  adset: { queryKey: QUERY_KEYS.ADSET, fetchItem: fetchAdset, buildView: buildAdsetView },
  ad: { queryKey: QUERY_KEYS.AD, fetchItem: fetchAd, buildView: buildAdView },
};

// The Overview tab of one campaign, ad set or ad, with its numbers in the chosen period
export function AdItemPage() {
  const accounts = useSelectedAdAccount();
  const { accountId, activeAccount } = accounts;
  const itemPaths = useAdItemPaths();
  const { level, itemId, label, back } = itemPaths;
  const { queryKey, fetchItem, buildView } = LEVELS[level];
  const { range, periodProps, periodLabel } = useResultsPeriod();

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
      <ItemNotLoaded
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
          <PreviousNextButtons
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
