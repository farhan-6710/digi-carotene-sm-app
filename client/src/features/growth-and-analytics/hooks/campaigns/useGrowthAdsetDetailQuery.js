import { useCallback, useMemo } from "react";

import { fetchAdMetricsByAdset } from "@/services/growth/adMetricsService";
import { fetchAdsByAdset } from "@/services/growth/adsService";
import {
  fetchAdsetMetricsByAdsetId,
  fetchAdsetNeighborIds,
} from "@/services/growth/adsetMetricsService";
import { fetchAdsetById } from "@/services/growth/adsetsService";
import { useFetch } from "@/shared/hooks/useFetch";
import {
  filterAdMetricsByRange,
  filterAdsetMetricsByRange,
} from "@/features/growth-and-analytics/utils/dashboard/dashboardDataFilters";
import { buildGrowthAdsetDetailView } from "@/features/growth-and-analytics/utils/campaigns/growthAdsetDetail";
import { useGrowthDateRange } from "@/features/growth-and-analytics/hooks/shared/useGrowthDateRange";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";

const EMPTY = null;

export function useGrowthAdsetDetailQuery(campaignId, adsetId) {
  const { range, dateFilterProps, periodLabel } = useGrowthDateRange();
  const { activeAccount, accountId } = useGrowthSelectedAdAccount();

  const load = useCallback(async () => {
    if (!campaignId || !adsetId || !accountId || !activeAccount) return EMPTY;

    const [adset, metricRows, ads, adMetricRows, neighbors] = await Promise.all([
      fetchAdsetById(accountId, adsetId),
      fetchAdsetMetricsByAdsetId(accountId, adsetId),
      fetchAdsByAdset(accountId, adsetId),
      fetchAdMetricsByAdset(accountId, adsetId),
      fetchAdsetNeighborIds(accountId, campaignId, adsetId),
    ]);

    if (!adset) return EMPTY;

    return {
      adset,
      metricRows,
      ads,
      adMetricRows,
      account: activeAccount,
      neighbors,
    };
  }, [campaignId, adsetId, accountId, activeAccount]);

  const { data, isLoading, error, reload } = useFetch(load, EMPTY);

  const view = useMemo(() => {
    if (!data) return null;

    const filteredAdsetMetrics = filterAdsetMetricsByRange(data.metricRows, range);
    const filteredAdMetrics = filterAdMetricsByRange(data.adMetricRows, range);

    return buildGrowthAdsetDetailView(
      data.adset,
      filteredAdsetMetrics,
      data.ads,
      filteredAdMetrics,
      data.account,
      data.neighbors,
    );
  }, [data, range]);

  return {
    view,
    isLoading,
    error,
    reload,
    dateFilterProps,
    periodLabel,
    range,
  };
}
