import {
  text,
  withAccountParam,
} from "@/utils/assistant/assistantToolArgs";
import { fetchCampaignLearning } from "@/services/growth/learningService";

export const getCampaignBenchmark = async (_userId, args, ctx) => {
  const adAccountId = text(args, "ad_account_id");
  const campaignId = text(args, "campaign_id");
  if (!adAccountId || !campaignId) {
    return { error: "ad_account_id and campaign_id are required." };
  }
  const learning = await fetchCampaignLearning(adAccountId, campaignId);
  const benchmark = learning?.active_benchmark;
  const kpiConfig = learning?.kpi_config;
  return {
    campaignId,
    benchmark: benchmark
      ? {
          mode: benchmark.mode,
          status: benchmark.status,
          values: benchmark.values,
          bestWindows: benchmark.best_windows,
          reason: benchmark.reason,
          createdAt: benchmark.created_at,
        }
      : null,
    kpiConfig: kpiConfig
      ? {
          primaryKpi: kpiConfig.primary_kpi,
          secondaryKpis: kpiConfig.secondary_kpis,
        }
      : null,
    learningLink: withAccountParam(
      `${ctx.basePath}/campaigns/${campaignId}/learning`,
      adAccountId,
    ),
  };
};
