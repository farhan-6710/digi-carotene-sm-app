import { useCallback } from "react";

import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import type { LearningLevel } from "@/features/growth-and-analytics/types/benchmarks";
import type { LearningData } from "@/features/growth-and-analytics/types/learningHooks";
import { defaultKpisForCampaign } from "@/features/growth-and-analytics/utils/learning/defaultCampaignKpis";
import { fetchBenchmark } from "@/services/growth/benchmarkService";
import { createKpiConfig, fetchKpiConfig } from "@/services/growth/kpiConfigService";
import { fetchLearningSource } from "@/services/growth/learningSourceService";
import { useFetch } from "@/shared/hooks/useFetch";

/** Daily rows, KPI config (created with defaults on first visit) and benchmarks. Null without metrics. */
export function useLearningData(level: LearningLevel, campaignId: string, entityId: string) {
  const { activeAccount, accountId } = useGrowthSelectedAdAccount();

  const load = useCallback(async (): Promise<LearningData | null> => {
    if (!campaignId || !entityId || !accountId || !activeAccount) return null;
    const [source, savedConfig, active, pending] = await Promise.all([
      fetchLearningSource(level, accountId, entityId),
      fetchKpiConfig(level, accountId, entityId),
      fetchBenchmark(level, accountId, entityId, "active"),
      fetchBenchmark(level, accountId, entityId, "pending"),
    ]);
    if (source.dailyRows.length === 0) return null;

    const kpiConfig =
      savedConfig ??
      (await createKpiConfig(
        level,
        { adAccountId: accountId, campaignId, entityId },
        defaultKpisForCampaign(activeAccount.platform, source.objective),
      ));
    return { source, kpiConfig, benchmarks: { active, pending } };
  }, [level, campaignId, entityId, accountId, activeAccount]);

  return useFetch(load, null);
}
