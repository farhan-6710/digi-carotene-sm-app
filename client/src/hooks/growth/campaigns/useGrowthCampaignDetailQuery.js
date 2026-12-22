import { useCallback, useMemo } from "react";

import {
  fetchAdCampaignMetricsByCampaignId,
  fetchAdCampaignNeighborIds,
} from "@/services/growth/adCampaignMetricsService";
import { fetchAdsetMetricsByCampaign } from "@/services/growth/adsetMetricsService";
import { fetchAdsetsByCampaign } from "@/services/growth/adsetsService";
import { useFetch } from "@/hooks/shared/useFetch";
import {
  filterAdsetMetricsByRange,
  filterCampaignMetricsByRange,
} from "@/utils/growth/dashboard/dashboardDataFilters";
import { buildGrowthCampaignDetailView } from "@/utils/growth/campaigns/growthCampaignDetail";
import { useGrowthDateRange } from "@/hooks/growth/shared/useGrowthDateRange";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";

const EMPTY = null;

export function useGrowthCampaignDetailQuery(campaignId) {
  const { range, dateFilterProps, periodLabel } = useGrowthDateRange();
  const { activeAccount, accountId } = useGrowthSelectedAdAccount();

  const load = useCallback(async () => {
    if (!campaignId || !accountId || !activeAccount) return EMPTY;

    const [dailyRows, adsets, adsetMetricRows, neighbors] = await Promise.all([
      fetchAdCampaignMetricsByCampaignId(accountId, campaignId),
      fetchAdsetsByCampaign(accountId, campaignId),
      fetchAdsetMetricsByCampaign(accountId, campaignId),
      fetchAdCampaignNeighborIds(accountId, campaignId),
    ]);

    if (dailyRows.length === 0 && adsetMetricRows.length === 0) return EMPTY;

    return {
      dailyRows,
      adsets,
      adsetMetricRows,
      account: activeAccount,
      neighbors,
    };
  }, [campaignId, accountId, activeAccount]);

  const { data, isLoading, error, reload } = useFetch(load, EMPTY);

  const view = useMemo(() => {
    if (!data) return null;

    const filteredDaily = filterCampaignMetricsByRange(data.dailyRows, range);
    const filteredAdset = filterAdsetMetricsByRange(data.adsetMetricRows, range);

    return buildGrowthCampaignDetailView(
      filteredDaily,
      data.adsets,
      filteredAdset,
      data.account,
      data.neighbors,
      {
        dailyRows: data.dailyRows,
        adsetMetricRows: data.adsetMetricRows,
      },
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
