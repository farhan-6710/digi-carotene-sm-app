import { useCallback, useMemo, useState } from "react";

import { fetchAdMetricsByAdId } from "@/services/growth/adMetricsService";
import { fetchAdById } from "@/services/growth/adsService";
import { fetchAdsetById } from "@/services/growth/adsetsService";
import { useFetch } from "@/shared/hooks/useFetch";
import { BENCHMARK_DEFAULT_MIN_RESULTS } from "@/features/growth-and-analytics/constants/learning/campaignLearning";
import { buildCampaignLearningView } from "@/features/growth-and-analytics/utils/learning/buildCampaignLearningView";
import { defaultKpisForCampaign } from "@/features/growth-and-analytics/utils/learning/defaultCampaignKpis";
import { toLearningRows } from "@/features/growth-and-analytics/utils/learning/toLearningRows";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";

const EMPTY = null;

export function useAdLearning(adsetId, adId) {
  const { activeAccount, accountId } = useGrowthSelectedAdAccount();
  const [rangeDays, setRangeDays] = useState(7);
  const [chartKpi, setChartKpi] = useState(null);

  const load = useCallback(async () => {
    if (!adId || !accountId) return EMPTY;
    const [metrics, ad, adset] = await Promise.all([
      fetchAdMetricsByAdId(accountId, adId),
      fetchAdById(accountId, adId),
      adsetId ? fetchAdsetById(accountId, adsetId) : Promise.resolve(null),
    ]);
    if (!ad && metrics.length === 0) return EMPTY;
    const objective = adset?.performanceGoal ?? null;
    return {
      dailyRows: toLearningRows(metrics, objective, (row) => ({ campaignId: row.adId, campaignName: row.adName })),
      adName: ad?.adName ?? metrics[0]?.adName ?? "Ad",
      objective,
    };
  }, [adId, adsetId, accountId]);

  const { data: raw, isLoading, error } = useFetch(load, EMPTY);

  const kpiConfig = useMemo(() => {
    if (!activeAccount || !accountId || !raw) return null;
    const defaults = defaultKpisForCampaign(activeAccount.platform, raw.objective);
    return {
      id: "ad-default",
      adAccountId: accountId,
      campaignId: adId,
      primaryKpi: defaults.primaryKpi,
      primaryDirection: defaults.primaryDirection,
      secondaryKpis: defaults.secondaryKpis,
      minResults: BENCHMARK_DEFAULT_MIN_RESULTS,
      qualifiedCallSeconds: 60,
      lastGoalChangeAt: null,
    };
  }, [activeAccount, accountId, raw, adId]);

  const view = useMemo(() => {
    if (!raw || !kpiConfig || !activeAccount) return null;
    return buildCampaignLearningView({
      campaignId: adId,
      campaignName: raw.adName,
      status: "Active",
      objective: raw.objective,
      account: activeAccount,
      dailyRows: raw.dailyRows,
      kpiConfig,
      benchmark: null,
      pendingBenchmark: null,
      rangeDays,
      chartKpi: chartKpi ?? kpiConfig.primaryKpi,
    });
  }, [raw, kpiConfig, activeAccount, adId, rangeDays, chartKpi]);

  return {
    view,
    isLoading,
    error,
    rangeDays,
    setRangeDays,
    chartKpi: chartKpi ?? kpiConfig?.primaryKpi ?? "cost_per_result",
    setChartKpi,
  };
}
