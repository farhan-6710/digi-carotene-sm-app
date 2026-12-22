import { useCallback, useMemo } from "react";

import { useGrowthDateRange } from "@/hooks/growth/shared/useGrowthDateRange";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { buildCampaignRows } from "@/utils/growth/campaigns/campaignMetrics";
import {
  buildSpendTrend,
  spendTrendChartTitle,
} from "@/utils/growth/campaigns/campaignSpendTrend";
import { buildCampaignStatCards } from "@/utils/growth/campaigns/campaignStatCards";
import { filterCampaignMetricsByRange } from "@/utils/growth/dashboard/dashboardDataFilters";
import { enrichCampaignRowsWithLearning } from "@/utils/growth/learning/enrichCampaignRowsWithLearning";
import { isAdAnalyticsReady } from "@/utils/growth/shared/platformConfig";
import { fetchAdCampaignMetricsForAccount } from "@/services/growth/adCampaignMetricsService";
import { fetchActiveBenchmarksForAccount } from "@/services/growth/benchmarkService";
import { useFetch } from "@/hooks/shared/useFetch";

export function useGrowthCampaigns() {
  const { range, dateFilterProps, periodLabel } = useGrowthDateRange();
  const {
    activeAccount,
    isLoading: isAccountsLoading,
    error: accountsError,
    hasAccounts,
  } = useGrowthSelectedAdAccount();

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
        : { points: [], granularity: "day" },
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
    hasAccounts,
  };
}
