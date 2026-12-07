import { useCallback, useMemo } from "react";

import { useSaveGrowthReport } from "@/features/growth-and-analytics/hooks/reports/useSaveGrowthReport";
import { useGrowthDateRange } from "@/features/growth-and-analytics/hooks/shared/useGrowthDateRange";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import { buildCampaignRows } from "@/features/growth-and-analytics/utils/campaigns/campaignMetrics";
import {
  buildSpendTrend,
  spendTrendChartTitle,
} from "@/features/growth-and-analytics/utils/campaigns/campaignSpendTrend";
import { buildCampaignStatCards } from "@/features/growth-and-analytics/utils/campaigns/campaignStatCards";
import { filterCampaignMetricsByRange } from "@/features/growth-and-analytics/utils/dashboard/dashboardDataFilters";
import { enrichCampaignRowsWithLearning } from "@/features/growth-and-analytics/utils/learning/enrichCampaignRowsWithLearning";
import { isAdAnalyticsReady } from "@/features/growth-and-analytics/utils/shared/platformConfig";
import { fetchAdCampaignMetricsForAccount } from "@/services/growth/adCampaignMetricsService";
import { fetchActiveBenchmarksForAccount } from "@/services/growth/campaignBenchmarkService";
import { useFetch } from "@/shared/hooks/useFetch";

export function useGrowthCampaigns() {
  const { range, dateFilterProps, periodLabel } = useGrowthDateRange();
  const {
    activeAccount,
    isLoading: isAccountsLoading,
    error: accountsError,
    hasAccounts,
  } = useGrowthSelectedAdAccount();

  const { isGeneratingReport, saveReport } = useSaveGrowthReport(range);
  const adAccountId = activeAccount?.id ?? "";
  const currencyCode = activeAccount?.currencyCode ?? "INR";
  const adsPlatform = activeAccount?.platform ?? "meta_ads";
  const analyticsReady = isAdAnalyticsReady(adsPlatform);

  const loadMetrics = useCallback(
    () =>
      adAccountId && analyticsReady
        ? fetchAdCampaignMetricsForAccount(adAccountId, range)
        : Promise.resolve([]),
    [adAccountId, analyticsReady, range],
  );
  const {
    data: metrics,
    isLoading: isMetricsLoading,
    error: metricsError,
  } = useFetch(loadMetrics, []);

  const loadBenchmarks = useCallback(
    () =>
      adAccountId && analyticsReady
        ? fetchActiveBenchmarksForAccount(adAccountId)
        : Promise.resolve([]),
    [adAccountId, analyticsReady],
  );
  const { data: benchmarks } = useFetch(loadBenchmarks, []);

  const filteredMetrics = useMemo(
    () => filterCampaignMetricsByRange(metrics, range),
    [metrics, range],
  );

  const statCards = useMemo(
    () =>
      analyticsReady
        ? buildCampaignStatCards(filteredMetrics, currencyCode, adsPlatform)
        : [],
    [analyticsReady, filteredMetrics, currencyCode, adsPlatform],
  );
  const spendTrend = useMemo(
    () =>
      analyticsReady
        ? buildSpendTrend(filteredMetrics)
        : { points: [], granularity: "day" as const },
    [analyticsReady, filteredMetrics],
  );
  const spendTrendTitle = spendTrendChartTitle(spendTrend.granularity);
  const campaignRows = useMemo(() => {
    if (!analyticsReady) return [];
    const base = buildCampaignRows(filteredMetrics);
    return enrichCampaignRowsWithLearning(
      base,
      filteredMetrics,
      benchmarks,
      adsPlatform,
    );
  }, [analyticsReady, filteredMetrics, benchmarks, adsPlatform]);

  const generateReport = async () => {
    if (!activeAccount || !analyticsReady) return;
    await saveReport({
      title: `${activeAccount.accountName} — Campaign Analytics`,
      type: "campaigns",
      platform: "campaigns",
    });
  };

  return {
    statCards,
    spendTrend,
    spendTrendTitle,
    campaignRows,
    adAccountId,
    adsPlatform,
    analyticsReady,
    isLoading: isAccountsLoading || (analyticsReady && isMetricsLoading),
    error: accountsError || metricsError,
    dateFilterProps,
    periodLabel,
    generateReport,
    isGeneratingReport,
    hasAccounts,
  };
}
