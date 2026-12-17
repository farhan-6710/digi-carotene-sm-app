import type { LearningLevel } from "@/features/growth-and-analytics/types/benchmarks";
import type { LearningSource } from "@/features/growth-and-analytics/types/learningHooks";
import { toLearningRows } from "@/features/growth-and-analytics/utils/learning/toLearningRows";
import { fetchAdCampaignMetricsByCampaignId } from "@/services/growth/adCampaignMetricsService";
import { fetchAdsetMetricsByAdsetId } from "@/services/growth/adsetMetricsService";
import { fetchAdsetById } from "@/services/growth/adsetsService";

async function fetchAdsetSource(adAccountId: string, adsetId: string): Promise<LearningSource> {
  const [metrics, adset] = await Promise.all([
    fetchAdsetMetricsByAdsetId(adAccountId, adsetId),
    fetchAdsetById(adAccountId, adsetId),
  ]);
  const objective = adset?.performanceGoal ?? null;
  return {
    dailyRows: toLearningRows(metrics, objective, (row) => ({ campaignId: row.adsetId, campaignName: row.adsetName })),
    name: adset?.adsetName ?? metrics[0]?.adsetName ?? "Ad set",
    status: "Active",
    objective,
  };
}

/** Daily metrics plus the name, status and goal shown on the learning tab. */
export async function fetchLearningSource(
  level: LearningLevel,
  adAccountId: string,
  entityId: string,
): Promise<LearningSource> {
  if (level === "adset") return fetchAdsetSource(adAccountId, entityId);

  const dailyRows = await fetchAdCampaignMetricsByCampaignId(adAccountId, entityId);
  const latest = dailyRows[0];
  return {
    dailyRows,
    name: latest?.campaignName ?? "",
    status: latest?.status ?? "Active",
    objective: latest?.objective ?? null,
  };
}
