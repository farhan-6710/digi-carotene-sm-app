import { MAX_RESULTS } from "@/constants/assistant/assistantTools";
import {
  aggregateMetricRows,
  filterByDateRange,
} from "@/utils/assistant/aggregateMetrics";
import {
  text,
  withAccountParam,
} from "@/utils/assistant/assistantToolArgs";
import { fetchAdsetDays, fetchAdsets } from "@/services/growth/adDaysService";

export const listAdsets = async (_userId, args, ctx) => {
  const adAccountId = text(args, "ad_account_id");
  const campaignId = text(args, "campaign_id");
  if (!adAccountId || !campaignId) {
    return { error: "ad_account_id and campaign_id are required." };
  }
  const adsets = await fetchAdsets(adAccountId, campaignId);
  return {
    adsets: adsets.slice(0, MAX_RESULTS).map((adset) => ({
      adsetId: adset.adset_id,
      name: adset.adset_name,
      status: adset.status ?? "Active",
      link: withAccountParam(
        `${ctx.basePath}/campaigns/${campaignId}/adsets/${adset.adset_id}`,
        adAccountId,
      ),
    })),
    total: adsets.length,
  };
};

export const getAdsetPerformance = async (_userId, args) => {
  const adAccountId = text(args, "ad_account_id");
  const adsetId = text(args, "adset_id");
  if (!adAccountId || !adsetId) {
    return { error: "ad_account_id and adset_id are required." };
  }
  const from = text(args, "from");
  const to = text(args, "to");
  const rows = filterByDateRange(
    await fetchAdsetDays(adAccountId, adsetId),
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
    name: sample.adset_name,
    campaignId: sample.campaign_id,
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
