import { useCallback } from "react";

import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import type { CampaignLearningRaw } from "@/features/growth-and-analytics/types/learningHooks";
import { defaultKpisForCampaign } from "@/features/growth-and-analytics/utils/learning/defaultCampaignKpis";
import { fetchAdCampaignMetricsByCampaignId } from "@/services/growth/adCampaignMetricsService";
import {
  fetchActiveBenchmark,
  fetchPendingBenchmark,
} from "@/services/growth/campaignBenchmarkService";
import {
  fetchCampaignKpiConfig,
  upsertCampaignKpiConfig,
} from "@/services/growth/campaignLearningService";
import { useFetch } from "@/shared/hooks/useFetch";

const EMPTY: CampaignLearningRaw | null = null;

/** Daily rows, KPI config (created with defaults on first visit) and benchmarks for the learning tab. */
export function useCampaignLearningData(campaignId: string) {
  const { activeAccount, accountId } = useGrowthSelectedAdAccount();

  const load = useCallback(async (): Promise<CampaignLearningRaw | null> => {
    if (!campaignId || !accountId) return EMPTY;
    const dailyRows = await fetchAdCampaignMetricsByCampaignId(
      accountId,
      campaignId,
    );
    if (dailyRows.length === 0) return EMPTY;
    const latest = dailyRows[0]!;
    return {
      dailyRows,
      campaignName: latest.campaignName,
      status: latest.status,
      objective: latest.objective,
    };
  }, [campaignId, accountId]);

  const loadConfig = useCallback(async () => {
    if (!campaignId || !accountId || !activeAccount) return null;
    const existing = await fetchCampaignKpiConfig(accountId, campaignId);
    if (existing) return existing;

    const rows = await fetchAdCampaignMetricsByCampaignId(accountId, campaignId);
    const objective = rows[0]?.objective ?? null;
    const defaults = defaultKpisForCampaign(activeAccount.platform, objective);
    return upsertCampaignKpiConfig({
      adAccountId: accountId,
      campaignId,
      ...defaults,
    });
  }, [campaignId, accountId, activeAccount]);

  const loadBenchmark = useCallback(async () => {
    if (!campaignId || !accountId) {
      return { active: null, pending: null };
    }
    const [active, pending] = await Promise.all([
      fetchActiveBenchmark(accountId, campaignId),
      fetchPendingBenchmark(accountId, campaignId),
    ]);
    return { active, pending };
  }, [campaignId, accountId]);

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
