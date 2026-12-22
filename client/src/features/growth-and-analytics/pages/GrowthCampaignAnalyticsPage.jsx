import { ChartSkeleton } from "@/shared/components/skeletons/ChartSkeleton";
import { GrowthAdAccountSelect } from "@/features/growth-and-analytics/components/accounts/GrowthAdAccountSelect";
import { GrowthAdsAnalyticsComingSoon } from "@/features/growth-and-analytics/components/accounts/GrowthAdsAnalyticsComingSoon";
import { GrowthNoAccountsEmpty } from "@/features/growth-and-analytics/components/accounts/GrowthNoAccountsEmpty";
import { GrowthSpendChart } from "@/features/growth-and-analytics/components/charts/GrowthSpendChart";
import { GrowthPageFilterActions } from "@/features/growth-and-analytics/components/shared/GrowthPageFilterActions";
import { GrowthRefetchButton } from "@/features/growth-and-analytics/components/shared/GrowthRefetchButton";
import { GrowthRefetchModal } from "@/features/growth-and-analytics/components/shared/GrowthRefetchModal";
import { GrowthStaleDataBanner } from "@/features/growth-and-analytics/components/shared/GrowthStaleDataBanner";
import { CampaignTable } from "@/features/growth-and-analytics/components/tables/CampaignTable";
import { useGrowthCampaigns } from "@/features/growth-and-analytics/hooks/campaigns/useGrowthCampaigns";
import { useAccountRefetch } from "@/features/growth-and-analytics/hooks/shared/useAccountRefetch";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import { isSyncStale } from "@/features/growth-and-analytics/utils/shared/isSyncStale";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { StatsCards } from "@/shared/components/StatsCards";

export function GrowthCampaignAnalyticsPage() {
  const {
    statCards,
    spendTrend,
    spendTrendTitle,
    campaignRows,
    adAccountId,
    adsPlatform,
    analyticsReady,
    isLoading,
    error,
    dateFilterProps,
    hasAccounts,
  } = useGrowthCampaigns();
  const { activeAccount } = useGrowthSelectedAdAccount();
  const { refetchAd, modalProps } = useAccountRefetch();
  const showNoAccounts = !hasAccounts && !isLoading;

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
          lastSyncedAt={activeAccount.lastSyncedAt}
          isStale={isSyncStale(activeAccount.lastSyncedAt)}
          onRefetch={() => void refetchAd(activeAccount)}
          refetchDisabled={modalProps.open}
        />
      ) : null}

      <GrowthRefetchModal {...modalProps} />

      {error ? <ErrorBanner message={error} /> : null}

      {showNoAccounts ? (
        <GrowthNoAccountsEmpty accountKind="ads" />
      ) : !analyticsReady ? (
        <GrowthAdsAnalyticsComingSoon platform={adsPlatform} />
      ) : (
        <>
          <StatsCards cards={statCards} isLoading={isLoading} />

          {isLoading ? (
            <ChartSkeleton chartClassName="h-72" />
          ) : (
            <>
            <GrowthSpendChart
              title={spendTrendTitle}
              description="Ad spend and conversions across the selected period."
              data={spendTrend.points}
              granularity={spendTrend.granularity}
            />

            {error && campaignRows.length === 0 ? null : (
              <CampaignTable
                rows={campaignRows}
                adAccountId={adAccountId}
                platform={adsPlatform}
              />
            )}
            </>
          )}
        </>
      )}
    </PageContent>
  );
}
