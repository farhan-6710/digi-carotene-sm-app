import { ChartSkeleton } from "@/shared/components/skeletons/ChartSkeleton";
import { GrowthNoAccountsEmpty } from "@/features/growth-and-analytics/components/accounts/GrowthNoAccountsEmpty";
import { GrowthOrganicAccountSelect } from "@/features/growth-and-analytics/components/accounts/GrowthOrganicAccountSelect";
import { GrowthPlatformComingSoon } from "@/features/growth-and-analytics/components/accounts/GrowthPlatformComingSoon";
import { GrowthDashboardCharts } from "@/features/growth-and-analytics/components/charts/GrowthDashboardCharts";
import { GrowthPageFilterActions } from "@/features/growth-and-analytics/components/shared/GrowthPageFilterActions";
import { GrowthRefetchButton } from "@/features/growth-and-analytics/components/shared/GrowthRefetchButton";
import { GrowthRefetchModal } from "@/features/growth-and-analytics/components/shared/GrowthRefetchModal";
import { GrowthStaleDataBanner } from "@/features/growth-and-analytics/components/shared/GrowthStaleDataBanner";
import { useGrowthDashboard } from "@/features/growth-and-analytics/hooks/dashboard/useGrowthDashboard";
import { useOrganicPageState } from "@/features/growth-and-analytics/hooks/shared/useOrganicPageState";
import { isSyncStale } from "@/features/growth-and-analytics/utils/shared/isSyncStale";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { StatsCards } from "@/shared/components/StatsCards";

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
          lastSyncedAt={activeAccount.lastSyncedAt}
          isStale={isSyncStale(activeAccount.lastSyncedAt)}
          onRefetch={() => void refetchOrganic(activeAccount)}
          refetchDisabled={modalProps.open}
        />
      ) : null}

      <GrowthRefetchModal
        {...modalProps}
        footnote="Follower history covers about the last 30 days (Meta limit)."
      />

      {error ? <ErrorBanner message={error} /> : null}

      {showNoAccounts ? (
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
