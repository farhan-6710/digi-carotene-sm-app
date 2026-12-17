import type { AssistantTool } from "@/features/growth-and-analytics/assistant/types/tools";
import {
  text,
  withAccountParam,
} from "@/features/growth-and-analytics/assistant/utils/assistantToolArgs";
import { fetchBenchmark } from "@/services/growth/benchmarkService";
import { fetchKpiConfig } from "@/services/growth/kpiConfigService";

export const getCampaignBenchmark: AssistantTool = async (_userId, args, ctx) => {
  const adAccountId = text(args, "ad_account_id");
  const campaignId = text(args, "campaign_id");
  if (!adAccountId || !campaignId) {
    return { error: "ad_account_id and campaign_id are required." };
  }
  const [benchmark, kpiConfig] = await Promise.all([
    fetchBenchmark("campaign", adAccountId, campaignId, "active"),
    fetchKpiConfig("campaign", adAccountId, campaignId),
  ]);
  return {
    campaignId,
    benchmark: benchmark
      ? {
          mode: benchmark.mode,
          status: benchmark.status,
          values: benchmark.values,
          bestWindows: benchmark.bestWindows,
          reason: benchmark.reason,
          createdAt: benchmark.createdAt,
        }
      : null,
    kpiConfig: kpiConfig
      ? {
          primaryKpi: kpiConfig.primaryKpi,
          secondaryKpis: kpiConfig.secondaryKpis,
        }
      : null,
    learningLink: withAccountParam(
      `${ctx.basePath}/campaigns/${campaignId}/learning`,
      adAccountId,
    ),
  };
};
