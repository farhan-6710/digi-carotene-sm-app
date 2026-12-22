import { useCallback, useMemo } from "react";

import { fetchAdMetricsByAdId, fetchAdNeighborIds } from "@/services/growth/adMetricsService";
import { fetchAdById } from "@/services/growth/adsService";
import { useFetch } from "@/shared/hooks/useFetch";
import { filterAdMetricsByRange } from "@/features/growth-and-analytics/utils/dashboard/dashboardDataFilters";
import { buildGrowthAdDetailView } from "@/features/growth-and-analytics/utils/campaigns/growthAdsetDetail";
import { useGrowthDateRange } from "@/features/growth-and-analytics/hooks/shared/useGrowthDateRange";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";

const EMPTY = null;

export function useGrowthAdDetailQuery(campaignId, adsetId, adId) {
  const { range, dateFilterProps, periodLabel } = useGrowthDateRange();
  const { activeAccount, accountId } = useGrowthSelectedAdAccount();

  const load = useCallback(async () => {
    if (!campaignId || !adsetId || !adId || !accountId || !activeAccount) return EMPTY;

    const [ad, dailyRows, neighbors] = await Promise.all([
      fetchAdById(accountId, adId),
      fetchAdMetricsByAdId(accountId, adId),
      fetchAdNeighborIds(accountId, adsetId, adId),
    ]);

    if (!ad) return EMPTY;

    return {
      ad,
      dailyRows,
      account: activeAccount,
      neighbors,
    };
  }, [campaignId, adsetId, adId, accountId, activeAccount]);

  const { data, isLoading, error, reload } = useFetch(load, EMPTY);

  const view = useMemo(() => {
    if (!data) return null;

    const filteredDaily = filterAdMetricsByRange(data.dailyRows, range);

    return buildGrowthAdDetailView(
      data.ad,
      filteredDaily,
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
