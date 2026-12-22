import { MAX_RESULTS } from "@/constants/assistant/assistantTools";
import {
  aggregateMetricRows,
  filterByDateRange,
} from "@/utils/assistant/aggregateMetrics";
import { text } from "@/utils/assistant/assistantToolArgs";
import { fetchAdDays, fetchAds } from "@/services/growth/adDaysService";

export const listAds = async (_userId, args) => {
  const adAccountId = text(args, "ad_account_id");
  const adsetId = text(args, "adset_id");
  if (!adAccountId || !adsetId) {
    return { error: "ad_account_id and adset_id are required." };
  }
  const ads = await fetchAds(adAccountId, adsetId);
  return {
    ads: ads.slice(0, MAX_RESULTS).map((ad) => ({
      adId: ad.ad_id,
      name: ad.ad_name,
      status: ad.status ?? "Active",
      campaignId: ad.campaign_id,
    })),
    total: ads.length,
  };
};

export const getAdPerformance = async (_userId, args) => {
  const adAccountId = text(args, "ad_account_id");
  const adId = text(args, "ad_id");
  if (!adAccountId || !adId) {
    return { error: "ad_account_id and ad_id are required." };
  }
  const from = text(args, "from");
  const to = text(args, "to");
  const rows = filterByDateRange(
    await fetchAdDays(adAccountId, adId),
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
    name: sample.ad_name,
    campaignId: sample.campaign_id,
    adsetId: sample.adset_id,
    from: from ?? null,
    to: to ?? null,
    totals: aggregateMetricRows(rows),
    recentDays: rows.slice(0, 7).map((row) => ({
      date: row.metric_date,
      spend: row.spend,
      clicks: row.clicks,
      conversions: row.conversions,
    })),
  };
};
