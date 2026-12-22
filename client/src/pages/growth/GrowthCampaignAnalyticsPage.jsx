import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { GrowthAdAccountSelect } from "@/components/growth/accounts/GrowthAdAccountSelect";
import { GrowthAdsAnalyticsComingSoon } from "@/components/growth/accounts/GrowthAdsAnalyticsComingSoon";
import { GrowthNoAccountsEmpty } from "@/components/growth/accounts/GrowthNoAccountsEmpty";
import { GrowthSpendChart } from "@/components/growth/charts/GrowthSpendChart";
import { GrowthPageFilterActions } from "@/components/growth/shared/GrowthPageFilterActions";
import { GrowthRefetchButton } from "@/components/growth/shared/GrowthRefetchButton";
import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";
import { GrowthStaleDataBanner } from "@/components/growth/shared/GrowthStaleDataBanner";
import { CampaignTable } from "@/components/growth/tables/CampaignTable";
import { useGrowthCampaigns } from "@/hooks/growth/campaigns/useGrowthCampaigns";
import { useAccountRefetch } from "@/hooks/growth/shared/useAccountRefetch";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { isSyncStale } from "@/utils/growth/shared/isSyncStale";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatsCards } from "@/components/shared/StatsCards";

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
