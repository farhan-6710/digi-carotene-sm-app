import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { GrowthNoAccountsEmpty } from "@/components/growth/accounts/GrowthNoAccountsEmpty";
import { GrowthOrganicAccountSelect } from "@/components/growth/accounts/GrowthOrganicAccountSelect";
import { GrowthPlatformComingSoon } from "@/components/growth/accounts/GrowthPlatformComingSoon";
import { GrowthDashboardCharts } from "@/components/growth/charts/GrowthDashboardCharts";
import { GrowthPageFilterActions } from "@/components/growth/shared/GrowthPageFilterActions";
import { GrowthRefetchButton } from "@/components/growth/shared/GrowthRefetchButton";
import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";
import { GrowthStaleDataBanner } from "@/components/growth/shared/GrowthStaleDataBanner";
import { useGrowthDashboard } from "@/hooks/growth/dashboard/useGrowthDashboard";
import { useOrganicPageState } from "@/hooks/growth/shared/useOrganicPageState";
import { isSyncStale } from "@/utils/growth/shared/isSyncStale";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatsCards } from "@/components/shared/StatsCards";

export function GrowthDashboardPage() {
  const {
    statCards,
    postsDataRows,
    contentTypeSplit,
    isFacebook,
    isLoading,
    error,
    dateFilterProps,
    hasAccounts,
  } = useGrowthDashboard();
  const {
    activeAccount,
    refetchOrganic,
    modalProps,
    showNoAccounts,
    showComingSoon,
    showLive: showLiveDashboard,
    canRefetch,
    retryAccounts,
  } = useOrganicPageState(hasAccounts, isLoading);

  return (
    <PageContent>
      <PageHeader
        heading="Growth Overview"
        description={
          isFacebook
            ? "Page followers, media views, and engagements for the selected Facebook Page."
            : "Audience growth, reach, and interactions for the selected account."
        }
        actions={
          hasAccounts ? (
            <GrowthPageFilterActions
              accountSelect={<GrowthOrganicAccountSelect />}
              showFilters={showLiveDashboard}
              filtersTitle="Date filters"
              leading={
                canRefetch && activeAccount ? (
                  <GrowthRefetchButton
                    disabled={modalProps.open}
                    onClick={() => void refetchOrganic(activeAccount)}
                  />
                ) : null
              }
              dateFilterProps={dateFilterProps}
            />
          ) : null
        }
      />

      {canRefetch && activeAccount ? (
        <GrowthStaleDataBanner
          lastSyncedAt={activeAccount.last_synced_at}
          isStale={isSyncStale(activeAccount.last_synced_at)}
          onRefetch={() => void refetchOrganic(activeAccount)}
          refetchDisabled={modalProps.open}
        />
      ) : null}

      <GrowthRefetchModal
        {...modalProps}
        footnote="Follower history covers about the last 30 days (Meta limit)."
      />

      {error ? <ErrorBanner message={error} onRetry={retryAccounts} /> : null}

      {!hasAccounts && retryAccounts ? null : showNoAccounts ? (
        <GrowthNoAccountsEmpty accountKind="organic" />
      ) : showComingSoon && activeAccount ? (
        <GrowthPlatformComingSoon
          platform={activeAccount.platform}
          surface="dashboard"
        />
      ) : (
        <>
          <StatsCards cards={statCards} isLoading={isLoading} />

          {isLoading ? (
            <ChartSkeleton count={2} />
          ) : showLiveDashboard ? (
            <GrowthDashboardCharts
              isFacebook={isFacebook}
              postsDataRows={postsDataRows}
              contentTypeSplit={contentTypeSplit}
            />
          ) : null}
        </>
      )}
    </PageContent>
  );
}
