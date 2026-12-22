import { useQuery } from "@tanstack/react-query";

import { GrowthAdAccountSelect } from "@/components/growth/accounts/GrowthAdAccountSelect";
import { GrowthAdsAnalyticsComingSoon } from "@/components/growth/accounts/GrowthAdsAnalyticsComingSoon";
import { GrowthNoAccountsEmpty } from "@/components/growth/accounts/GrowthNoAccountsEmpty";
import { CampaignResults } from "@/components/growth/campaigns/CampaignResults";
import { GrowthPageFilterActions } from "@/components/growth/shared/GrowthPageFilterActions";
import { GrowthRefetchButton } from "@/components/growth/shared/GrowthRefetchButton";
import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";
import { GrowthStaleDataBanner } from "@/components/growth/shared/GrowthStaleDataBanner";
import { PageContent } from "@/components/layout/PageContent";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAccountRefetch } from "@/hooks/growth/shared/useAccountRefetch";
import { useGrowthDateRange } from "@/hooks/growth/shared/useGrowthDateRange";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { fetchCampaigns } from "@/services/growth/adNumbersService";
import { fetchActiveBenchmarksForAccount } from "@/services/growth/benchmarkService";
import { isSyncStale } from "@/utils/growth/shared/isSyncStale";
import { isAdAnalyticsReady } from "@/utils/growth/shared/platformConfig";

const NO_ROWS = [];

// The numbers of all campaigns of one ad account
export function GrowthCampaignAnalyticsPage() {
  const { range, dateFilterProps } = useGrowthDateRange();
  const { refetchAd, modalProps } = useAccountRefetch();
  const accounts = useGrowthSelectedAdAccount();
  const { accountId, activeAccount, hasAccounts } = accounts;
  const platform = activeAccount?.platform ?? "meta_ads";
  const analyticsReady = isAdAnalyticsReady(platform);
  const canLoad = Boolean(accountId) && analyticsReady;

  // Fetch the days of all campaigns in the period
  const campaigns = useQuery({
    queryKey: QUERY_KEYS.CAMPAIGNS(accountId, range.from, range.to),
    queryFn: () => fetchCampaigns(accountId, range),
    enabled: canLoad,
  });

  // Fetch the targets for the learning columns, still straight from Supabase. Without them the table still works
  const benchmarks = useQuery({
    queryKey: QUERY_KEYS.ACTIVE_BENCHMARKS(accountId),
    queryFn: () => fetchActiveBenchmarksForAccount(accountId),
    enabled: canLoad,
  });

  const showNoAccounts = !hasAccounts && !accounts.isLoading;

  return (
    <PageContent>
      <PageHeader
        heading="Campaign Analytics"
        description="Track paid performance across Meta and Google Ads."
        actions={
          hasAccounts ? (
            <GrowthPageFilterActions
              accountSelect={<GrowthAdAccountSelect />}
              showFilters={analyticsReady}
              filtersTitle="Campaign filters"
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
          ) : null
        }
      />

      {analyticsReady && activeAccount ? (
        <GrowthStaleDataBanner
          lastSyncedAt={activeAccount.last_synced_at}
          isStale={isSyncStale(activeAccount.last_synced_at)}
          onRefetch={() => void refetchAd(activeAccount)}
          refetchDisabled={modalProps.open}
        />
      ) : null}

      <GrowthRefetchModal {...modalProps} />

      {accounts.error ? <ErrorBanner message={accounts.error} onRetry={accounts.retry} /> : null}
      {campaigns.isError ? (
        <ErrorBanner message={campaigns.error.message} onRetry={() => void campaigns.refetch()} />
      ) : null}

      {showNoAccounts ? (
        accounts.error ? null : <GrowthNoAccountsEmpty accountKind="ads" />
      ) : !analyticsReady ? (
        <GrowthAdsAnalyticsComingSoon platform={platform} />
      ) : campaigns.isLoadingError ? null : (
        <CampaignResults
          days={campaigns.data ?? NO_ROWS}
          benchmarks={benchmarks.data ?? NO_ROWS}
          adAccountId={accountId}
          platform={platform}
          currencyCode={activeAccount?.currency_code ?? "INR"}
          isLoading={campaigns.isPending}
        />
      )}
    </PageContent>
  );
}
