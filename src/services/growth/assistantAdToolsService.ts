import { MAX_RESULTS } from "@/features/growth-and-analytics/assistant/constants/assistantTools";
import type { AssistantTool } from "@/features/growth-and-analytics/assistant/types/tools";
import {
  aggregateMetricRows,
  filterByDateRange,
} from "@/features/growth-and-analytics/assistant/utils/aggregateMetrics";
import { text } from "@/features/growth-and-analytics/assistant/utils/assistantToolArgs";
import { fetchAdMetricsByAdId } from "@/services/growth/adMetricsService";
import { fetchAdsByAdset } from "@/services/growth/adsService";

export const listAds: AssistantTool = async (_userId, args) => {
  const adAccountId = text(args, "ad_account_id");
  const adsetId = text(args, "adset_id");
  if (!adAccountId || !adsetId) {
    return { error: "ad_account_id and adset_id are required." };
  }
  const ads = await fetchAdsByAdset(adAccountId, adsetId);
  return {
    ads: ads.slice(0, MAX_RESULTS).map((ad) => ({
      adId: ad.adId,
      name: ad.adName,
      status: ad.status,
      campaignId: ad.campaignId,
    })),
    total: ads.length,
  };
};

export const getAdPerformance: AssistantTool = async (_userId, args) => {
  const adAccountId = text(args, "ad_account_id");
  const adId = text(args, "ad_id");
  if (!adAccountId || !adId) {
    return { error: "ad_account_id and ad_id are required." };
  }
  const from = text(args, "from");
  const to = text(args, "to");
  const rows = filterByDateRange(
    await fetchAdMetricsByAdId(adAccountId, adId),
    from,
    to,
  );
  if (!rows.length) {
    return {
      adId,
      totals: null,
      message: "No synced daily metrics for this ad in that range.",
    };
  }
  const sample = rows[0];
  return {
    adId,
    name: sample.adName,
    campaignId: sample.campaignId,
    adsetId: sample.adsetId,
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
