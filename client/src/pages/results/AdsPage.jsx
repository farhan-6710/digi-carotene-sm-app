import { useQuery } from "@tanstack/react-query";

import { AskPulseButton } from "@/components/assistant/AskPulseButton";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { AdAccountSelect } from "@/components/results/accounts/AdAccountSelect";
import { NoAccountsYet } from "@/components/results/accounts/NoAccountsYet";
import { AdAccountResults } from "@/components/results/campaigns/AdAccountResults";
import { UpdateNumbersButton } from "@/components/results/shared/UpdateNumbersButton";
import { UpdateNumbersModal } from "@/components/results/shared/UpdateNumbersModal";
import { NumbersAgeNotice } from "@/components/results/shared/NumbersAgeNotice";
import { ResultsTabs } from "@/components/results/shared/ResultsTabs";
import { PageLayout } from "@/components/layout/PageLayout";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAccountRefetch } from "@/hooks/results/shared/useAccountRefetch";
import { useAutomaticUpdate } from "@/hooks/results/shared/useAutomaticUpdate";
import { useResultsPeriod } from "@/hooks/results/shared/useResultsPeriod";
import { useResultsPortal } from "@/hooks/results/shared/useResultsPortal";
import { useSelectedAdAccount } from "@/hooks/results/shared/useSelectedAdAccount";
import { fetchCampaigns } from "@/services/results/adNumbersService";
import { fetchActiveBenchmarks } from "@/services/results/benchmarksService";
import { isSyncStale } from "@/utils/results/shared/syncAge";

const NO_ROWS = [];

// The ads of one account: what was spent, what it brought and which campaign needs attention
export function AdsPage() {
  const { headings, descriptions } = useResultsPortal();
  const { range, periodProps } = useResultsPeriod();
  const { refetchAd, modalProps } = useAccountRefetch();
  const accounts = useSelectedAdAccount();
  const { accountId, activeAccount, hasAccounts } = accounts;
  const { isUpdating, hasFailed } = useAutomaticUpdate(activeAccount);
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
    <PageLayout
      heading={headings.ads}
      description={descriptions.ads}
      actions={
        <>
          <AskPulseButton />
          {activeAccount ? (
            <UpdateNumbersButton isUpdating={isUpdating} onClick={() => refetchAd(activeAccount)} />
          ) : null}
        </>
      }
      tabs={<ResultsTabs activeId="ads" />}
      controls={
        activeAccount ? (
          <div className="space-y-3">
            {/* On a phone the account and the period each have their own row, so nothing is cut */}
            <div className="flex justify-between gap-2 max-sm:flex-col sm:items-center max-sm:[&>button]:justify-start max-sm:[&>button>svg:last-child]:ml-auto">
              <div className="flex min-w-0 sm:flex-1">
                <AdAccountSelect />
              </div>
              <PeriodPicker {...periodProps} size="default" />
            </div>
            <NumbersAgeNotice
              lastSyncedAt={activeAccount.last_synced_at}
              isStale={isSyncStale(activeAccount.last_synced_at)}
              onRefetch={() => refetchAd(activeAccount)}
              isUpdating={isUpdating}
              hasFailed={hasFailed}
            />
          </div>
        ) : null
      }
      error={accounts.error}
      onRetry={accounts.retry}
      dialog={<UpdateNumbersModal {...modalProps} />}
    >
      {campaigns.isError ? (
        <ErrorBanner message={campaigns.error.message} onRetry={() => void campaigns.refetch()} />
      ) : null}

      {benchmarks.isError ? (
        <ErrorBanner message={benchmarks.error.message} onRetry={() => void benchmarks.refetch()} />
      ) : null}

      {showNoAccounts && !accounts.error ? <NoAccountsYet kind="ads" /> : null}
      {showNoAccounts || campaigns.isLoadingError ? null : (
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
    </PageLayout>
  );
}
