import { useContext } from "react";
import { useQuery } from "@tanstack/react-query";

import { AskPulseButton } from "@/components/assistant/AskPulseButton";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { GrowthAdAccountSelect } from "@/components/growth/accounts/GrowthAdAccountSelect";
import { GrowthNoAccountsEmpty } from "@/components/growth/accounts/GrowthNoAccountsEmpty";
import { AdAccountResults } from "@/components/growth/campaigns/AdAccountResults";
import { GrowthRefetchButton } from "@/components/growth/shared/GrowthRefetchButton";
import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";
import { GrowthStaleDataBanner } from "@/components/growth/shared/GrowthStaleDataBanner";
import { GrowthTabs } from "@/components/growth/shared/GrowthTabs";
import { PageContent } from "@/components/layout/PageContent";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAccountRefetch } from "@/hooks/growth/shared/useAccountRefetch";
import { useGrowthDateRange } from "@/hooks/growth/shared/useGrowthDateRange";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { fetchCampaigns } from "@/services/growth/adNumbersService";
import { fetchActiveBenchmarks } from "@/services/growth/benchmarksService";
import { GrowthPortalContext } from "@/providers/growthPortalContext";
import { isSyncStale } from "@/utils/growth/shared/syncAge";

const NO_ROWS = [];

// The ads of one account: what was spent, what it brought and which campaign needs attention
export function AdsPage() {
  const { headings, descriptions } = useContext(GrowthPortalContext);
  const { range, periodProps } = useGrowthDateRange();
  const { refetchAd, modalProps } = useAccountRefetch();
  const accounts = useGrowthSelectedAdAccount();
  const { accountId, activeAccount, hasAccounts } = accounts;
  const platform = activeAccount?.platform ?? "meta_ads";

  // Fetch the days of all campaigns in the period
  const campaigns = useQuery({
    queryKey: QUERY_KEYS.CAMPAIGNS(accountId, range.from, range.to),
    queryFn: () => fetchCampaigns(accountId, range),
    enabled: Boolean(accountId),
  });

  // Fetch the benchmarks of the campaigns. Without them each campaign is compared with a usual day
  const benchmarks = useQuery({
    queryKey: QUERY_KEYS.ACTIVE_BENCHMARKS(accountId),
    queryFn: () => fetchActiveBenchmarks(accountId),
    enabled: Boolean(accountId),
  });

  const showNoAccounts = !hasAccounts && !accounts.isLoading;

  return (
    <PageContent>
      <PageHeader
        heading={headings.ads}
        description={descriptions.ads}
        actions={
          <>
            <AskPulseButton />
            {activeAccount ? (
              <GrowthRefetchButton disabled={modalProps.open} onClick={() => refetchAd(activeAccount)} />
            ) : null}
          </>
        }
        tabs={<GrowthTabs activeId="ads" />}
      />

      {activeAccount ? (
        <div className="space-y-3">
          {/* On a phone the account and the period each have their own row, so nothing is cut */}
          <div className="flex justify-between gap-2 max-sm:flex-col sm:items-center max-sm:[&>button]:justify-start max-sm:[&>button>svg:last-child]:ml-auto">
            <div className="flex min-w-0 sm:flex-1">
              <GrowthAdAccountSelect />
            </div>
            <PeriodPicker {...periodProps} size="default" />
          </div>
          <GrowthStaleDataBanner
            lastSyncedAt={activeAccount.last_synced_at}
            isStale={isSyncStale(activeAccount.last_synced_at)}
            onRefetch={() => refetchAd(activeAccount)}
            refetchDisabled={modalProps.open}
          />
        </div>
      ) : null}

      <GrowthRefetchModal {...modalProps} />

      {accounts.error ? <ErrorBanner message={accounts.error} onRetry={accounts.retry} /> : null}
      {campaigns.isError ? (
        <ErrorBanner message={campaigns.error.message} onRetry={() => void campaigns.refetch()} />
      ) : null}

      {showNoAccounts ? (
        accounts.error ? null : (
          <GrowthNoAccountsEmpty accountKind="ads" />
        )
      ) : campaigns.isLoadingError ? null : (
        <AdAccountResults
          days={campaigns.data ?? NO_ROWS}
          benchmarks={benchmarks.data ?? NO_ROWS}
          adAccountId={accountId}
          platform={platform}
          currencyCode={activeAccount?.currency_code ?? "INR"}
          periodKey={`${accountId} ${range.from} ${range.to}`}
          isLoading={campaigns.isPending}
        />
      )}
    </PageContent>
  );
}
