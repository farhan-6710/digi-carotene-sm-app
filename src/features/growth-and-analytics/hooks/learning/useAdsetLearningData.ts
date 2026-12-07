import { useCallback } from "react";

import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import type { AdsetLearningRaw } from "@/features/growth-and-analytics/types/learningHooks";
import { defaultKpisForCampaign } from "@/features/growth-and-analytics/utils/learning/defaultCampaignKpis";
import { mapAdsetMetricsToCampaignRows } from "@/features/growth-and-analytics/utils/learning/mapAdsetMetricsToCampaignRows";
import {
  fetchActiveAdsetBenchmark,
  fetchPendingAdsetBenchmark,
} from "@/services/growth/adsetBenchmarkService";
import { fetchAdsetKpiConfig, upsertAdsetKpiConfig } from "@/services/growth/adsetLearningService";
import { fetchAdsetMetricsByAdsetId } from "@/services/growth/adsetMetricsService";
import { fetchAdsetById } from "@/services/growth/adsetsService";
import { useFetch } from "@/shared/hooks/useFetch";

const EMPTY: AdsetLearningRaw | null = null;

/** Daily rows, KPI config (created with defaults on first visit) and benchmarks for the learning tab. */
export function useAdsetLearningData(campaignId: string, adsetId: string) {
  const { activeAccount, accountId } = useGrowthSelectedAdAccount();

  const load = useCallback(async (): Promise<AdsetLearningRaw | null> => {
    if (!adsetId || !accountId) return EMPTY;
    const [metrics, adset] = await Promise.all([
      fetchAdsetMetricsByAdsetId(accountId, adsetId),
      fetchAdsetById(accountId, adsetId),
    ]);
    if (metrics.length === 0 && !adset) return EMPTY;
    const objective = adset?.performanceGoal ?? null;
    const dailyRows = mapAdsetMetricsToCampaignRows(metrics, { objective });
    const adsetName =
      adset?.adsetName ?? metrics[0]?.adsetName ?? "Ad set";
    if (dailyRows.length === 0) {
      return { dailyRows: [], adsetName, objective };
    }
    return { dailyRows, adsetName, objective };
  }, [adsetId, accountId]);

  const loadConfig = useCallback(async () => {
    if (!adsetId || !campaignId || !accountId || !activeAccount) return null;
    const existing = await fetchAdsetKpiConfig(accountId, adsetId);
    if (existing) return existing;

    const adset = await fetchAdsetById(accountId, adsetId);
    const defaults = defaultKpisForCampaign(
      activeAccount.platform,
      adset?.performanceGoal ?? null,
    );
    return upsertAdsetKpiConfig({
      adAccountId: accountId,
      campaignId,
      adsetId,
      ...defaults,
    });
  }, [adsetId, campaignId, accountId, activeAccount]);

  const loadBenchmark = useCallback(async () => {
    if (!adsetId || !accountId) {
      return { active: null, pending: null };
    }
    const [active, pending] = await Promise.all([
      fetchActiveAdsetBenchmark(accountId, adsetId),
      fetchPendingAdsetBenchmark(accountId, adsetId),
    ]);
    return { active, pending };
  }, [adsetId, accountId]);

  const {
    data: raw,
    isLoading: isRawLoading,
    error: rawError,
    reload: reloadRaw,
  } = useFetch(load, EMPTY);
  const {
    data: kpiConfig,
    isLoading: isConfigLoading,
    reload: reloadConfig,
  } = useFetch(loadConfig, null);
  const {
    data: benchmarks,
    isLoading: isBenchLoading,
    reload: reloadBenchmarks,
  } = useFetch(loadBenchmark, { active: null, pending: null });

  const reload = useCallback(() => {
    reloadRaw();
    reloadConfig();
    reloadBenchmarks();
  }, [reloadRaw, reloadConfig, reloadBenchmarks]);

  return {
    raw,
    kpiConfig,
    benchmarks,
    isLoading: isRawLoading || isConfigLoading || isBenchLoading,
    rawError,
    reload,
  };
}
