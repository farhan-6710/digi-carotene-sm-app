import { GrowthAdAccountSelect } from "@/features/growth-and-analytics/components/accounts/GrowthAdAccountSelect";
import { GrowthAdsAnalyticsComingSoon } from "@/features/growth-and-analytics/components/accounts/GrowthAdsAnalyticsComingSoon";
import { GrowthNoAccountsEmpty } from "@/features/growth-and-analytics/components/accounts/GrowthNoAccountsEmpty";
import { GrowthSpendChart } from "@/features/growth-and-analytics/components/charts/GrowthSpendChart";
import { GrowthGenerateReportButton } from "@/features/growth-and-analytics/components/shared/GrowthGenerateReportButton";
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
    generateReport,
    isGeneratingReport,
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
                <>
                  {activeAccount ? (
                    <GrowthRefetchButton
                      disabled={modalProps.open}
                      onClick={() => void refetchAd(activeAccount)}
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

          <GrowthSpendChart
            title={spendTrendTitle}
            description="Ad spend and conversions across the selected period."
            data={spendTrend.points}
            granularity={spendTrend.granularity}
          />

          <CampaignTable
            rows={campaignRows}
            adAccountId={adAccountId}
            platform={adsPlatform}
          />
        </>
      )}
    </PageContent>
  );
}
