import { GrowthNoAccountsEmpty } from "@/features/growth-and-analytics/components/accounts/GrowthNoAccountsEmpty";
import { GrowthOrganicAccountSelect } from "@/features/growth-and-analytics/components/accounts/GrowthOrganicAccountSelect";
import { GrowthPlatformComingSoon } from "@/features/growth-and-analytics/components/accounts/GrowthPlatformComingSoon";
import { GrowthContentPerformanceCharts } from "@/features/growth-and-analytics/components/charts/GrowthContentPerformanceCharts";
import { GrowthGenerateReportButton } from "@/features/growth-and-analytics/components/shared/GrowthGenerateReportButton";
import { GrowthPageFilterActions } from "@/features/growth-and-analytics/components/shared/GrowthPageFilterActions";
import { GrowthRefetchButton } from "@/features/growth-and-analytics/components/shared/GrowthRefetchButton";
import { GrowthRefetchModal } from "@/features/growth-and-analytics/components/shared/GrowthRefetchModal";
import { GrowthStaleDataBanner } from "@/features/growth-and-analytics/components/shared/GrowthStaleDataBanner";
import { useGrowthContentPerformance } from "@/features/growth-and-analytics/hooks/content/useGrowthContentPerformance";
import { useOrganicPageState } from "@/features/growth-and-analytics/hooks/shared/useOrganicPageState";
import { isSyncStale } from "@/features/growth-and-analytics/utils/shared/isSyncStale";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { StatsCards } from "@/shared/components/StatsCards";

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
    generateReport,
    isGeneratingReport,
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
                <>
                  {canRefetch && activeAccount ? (
                    <GrowthRefetchButton
                      disabled={modalProps.open}
                      onClick={() => void refetchOrganic(activeAccount)}
                    />
                  ) : null}
                  <GrowthGenerateReportButton
                    isGenerating={isGeneratingReport}
                    disabled={modalProps.open}
                    onClick={() => void generateReport()}
                  />
                </>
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
          surface="content"
        />
      ) : (
        <>
          <StatsCards cards={statCards} isLoading={isLoading} />

          {showLiveContent ? (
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
