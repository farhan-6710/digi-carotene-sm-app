import { useCallback, useMemo, useState } from "react";

import { fetchAdDays } from "@/services/growth/adDaysService";
import { fetchAd, fetchAdset } from "@/services/growth/adNumbersService";
import { useFetch } from "@/hooks/shared/useFetch";
import { BENCHMARK_DEFAULT_MIN_RESULTS } from "@/constants/growth/learning/campaignLearning";
import { buildCampaignLearningView } from "@/utils/growth/learning/buildCampaignLearningView";
import { defaultKpisForCampaign } from "@/utils/growth/learning/defaultCampaignKpis";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";

const EMPTY = null;

export function useAdLearning(adsetId, adId) {
  const { activeAccount, accountId } = useGrowthSelectedAdAccount();
  const [rangeDays, setRangeDays] = useState(7);
  const [chartKpi, setChartKpi] = useState(null);

  const load = useCallback(async () => {
    if (!adId || !accountId) return EMPTY;
    const [dailyRows, adPage, adsetPage] = await Promise.all([
      fetchAdDays(accountId, adId),
      fetchAd(accountId, adId),
      adsetId ? fetchAdset(accountId, adsetId) : Promise.resolve(null),
    ]);
    if (!adPage && dailyRows.length === 0) return EMPTY;
    return {
      dailyRows,
      adName: adPage?.ad.ad_name ?? dailyRows[0]?.ad_name ?? "Ad",
      objective: adsetPage?.adset.performance_goal ?? null,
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
