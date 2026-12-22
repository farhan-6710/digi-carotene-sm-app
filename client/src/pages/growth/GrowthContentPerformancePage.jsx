import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { GrowthNoAccountsEmpty } from "@/components/growth/accounts/GrowthNoAccountsEmpty";
import { GrowthOrganicAccountSelect } from "@/components/growth/accounts/GrowthOrganicAccountSelect";
import { GrowthPlatformComingSoon } from "@/components/growth/accounts/GrowthPlatformComingSoon";
import { GrowthContentPerformanceCharts } from "@/components/growth/charts/GrowthContentPerformanceCharts";
import { GrowthPageFilterActions } from "@/components/growth/shared/GrowthPageFilterActions";
import { GrowthRefetchButton } from "@/components/growth/shared/GrowthRefetchButton";
import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";
import { GrowthStaleDataBanner } from "@/components/growth/shared/GrowthStaleDataBanner";
import { useGrowthContentPerformance } from "@/hooks/growth/content/useGrowthContentPerformance";
import { useOrganicPageState } from "@/hooks/growth/shared/useOrganicPageState";
import { isSyncStale } from "@/utils/growth/shared/isSyncStale";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatsCards } from "@/components/shared/StatsCards";

export function GrowthContentPerformancePage() {
  const {
    statCards,
    typeSplit,
    engagementByType,
    postRows,
    isFacebook,
    isLoading,
    error,
    dateFilterProps,
    hasAccounts,
  } = useGrowthContentPerformance();
  const {
    activeAccount,
    refetchOrganic,
    modalProps,
    showNoAccounts,
    showComingSoon,
    showLive: showLiveContent,
    canRefetch,
    retryAccounts,
  } = useOrganicPageState(hasAccounts, isLoading);

  return (
    <PageContent>
      <PageHeader
        heading="Content Performance"
        description={
          isFacebook
            ? "See how Facebook Page posts perform across reactions, comments, and shares."
            : "Break down how individual posts perform across formats and engagement."
        }
        actions={
          hasAccounts ? (
            <GrowthPageFilterActions
              accountSelect={<GrowthOrganicAccountSelect />}
              showFilters={showLiveContent}
              filtersTitle="Content filters"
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
          surface="content"
        />
      ) : (
        <>
          <StatsCards cards={statCards} isLoading={isLoading} />

          {isLoading ? (
            <ChartSkeleton count={2} />
          ) : showLiveContent ? (
            <GrowthContentPerformanceCharts
              isFacebook={isFacebook}
              typeSplit={typeSplit}
              engagementByType={engagementByType}
              postRows={postRows}
            />
          ) : null}
        </>
      )}
    </PageContent>
  );
}
