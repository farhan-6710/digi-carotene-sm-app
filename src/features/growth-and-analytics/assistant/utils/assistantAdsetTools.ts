import { MAX_RESULTS } from "@/features/growth-and-analytics/assistant/constants/assistantTools";
import type { AssistantTool } from "@/features/growth-and-analytics/assistant/types/tools";
import {
  aggregateMetricRows,
  filterByDateRange,
} from "@/features/growth-and-analytics/assistant/utils/aggregateMetrics";
import {
  text,
  withAccountParam,
} from "@/features/growth-and-analytics/assistant/utils/assistantToolArgs";
import { fetchAdsetMetricsByAdsetId } from "@/services/growth/adsetMetricsService";
import { fetchAdsetsByCampaign } from "@/services/growth/adsetsService";

export const listAdsets: AssistantTool = async (_userId, args, ctx) => {
  const adAccountId = text(args, "ad_account_id");
  const campaignId = text(args, "campaign_id");
  if (!adAccountId || !campaignId) {
    return { error: "ad_account_id and campaign_id are required." };
  }
  const adsets = await fetchAdsetsByCampaign(adAccountId, campaignId);
  return {
    adsets: adsets.slice(0, MAX_RESULTS).map((adset) => ({
      adsetId: adset.adsetId,
      name: adset.adsetName,
      status: adset.status,
      link: withAccountParam(
        `${ctx.basePath}/campaigns/${campaignId}/adsets/${adset.adsetId}`,
        adAccountId,
      ),
    })),
    total: adsets.length,
  };
};

export const getAdsetPerformance: AssistantTool = async (_userId, args) => {
  const adAccountId = text(args, "ad_account_id");
  const adsetId = text(args, "adset_id");
  if (!adAccountId || !adsetId) {
    return { error: "ad_account_id and adset_id are required." };
  }
  const from = text(args, "from");
  const to = text(args, "to");
  const rows = filterByDateRange(
    await fetchAdsetMetricsByAdsetId(adAccountId, adsetId),
    from,
    to,
  );
  if (!rows.length) {
    return {
      adsetId,
      totals: null,
      message: "No synced daily metrics for this ad set in that range.",
    };
  }
  const sample = rows[0];
  return {
    adsetId,
    name: sample.adsetName,
    campaignId: sample.campaignId,
    from: from ?? null,
    to: to ?? null,
    totals: aggregateMetricRows(rows),
    recentDays: rows.slice(0, 7).map((row) => ({
      date: row.date,
      spend: row.spend,
      clicks: row.clicks,
      conversions: row.conversions,
    })),
  };
};
