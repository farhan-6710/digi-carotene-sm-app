import { MAX_RESULTS } from "@/constants/assistant/assistantTools";
import {
  aggregateMetricRows,
  filterByDateRange,
} from "@/utils/assistant/aggregateMetrics";
import {
  matches,
  text,
  withAccountParam,
} from "@/utils/assistant/assistantToolArgs";
import { fetchCampaignDays } from "@/services/growth/adDaysService";
import { fetchCampaigns } from "@/services/growth/adNumbersService";

export const listCampaigns = async (_userId, args, ctx) => {
  const adAccountId = text(args, "ad_account_id");
  if (!adAccountId) return { error: "ad_account_id is required." };
  const query = text(args, "query");
  const from = text(args, "from");
  const to = text(args, "to");
  const rows = filterByDateRange(
    await fetchCampaigns(adAccountId, { from, to }),
    from,
    to,
  );

  const byCampaign = new Map();
  for (const row of rows) {
    const current = byCampaign.get(row.campaign_id) ?? {
      name: row.campaign_name,
      status: row.status,
      objective: row.objective,
      rows: [],
    };
    current.rows.push(row);
    byCampaign.set(row.campaign_id, current);
  }

  const campaigns = [...byCampaign.entries()]
    .filter(([, value]) => matches(value.name, query))
    .map(([campaignId, value]) => ({
      campaignId,
      name: value.name,
      status: value.status,
      objective: value.objective,
      ...aggregateMetricRows(value.rows),
      link: withAccountParam(
        `${ctx.basePath}/campaigns/${campaignId}`,
        adAccountId,
      ),
      learningLink: withAccountParam(
        `${ctx.basePath}/campaigns/${campaignId}/learning`,
        adAccountId,
      ),
    }))
    .sort((a, b) => b.spend - a.spend)
    .slice(0, MAX_RESULTS);

  return { campaigns, total: byCampaign.size };
};

export const getCampaignPerformance = async (_userId, args, ctx) => {
  const adAccountId = text(args, "ad_account_id");
  const campaignId = text(args, "campaign_id");
  if (!adAccountId || !campaignId) {
    return { error: "ad_account_id and campaign_id are required." };
  }
  const from = text(args, "from");
  const to = text(args, "to");
  const rows = filterByDateRange(
    await fetchCampaignDays(adAccountId, campaignId),
    from,
    to,
  );
  if (!rows.length) {
    return {
      campaignId,
      totals: null,
      message: "No synced daily metrics for this campaign in that range.",
    };
  }
  const sample = rows[0];
  return {
    campaignId,
    name: sample.campaign_name,
    status: sample.status,
    objective: sample.objective,
    from: from ?? null,
    to: to ?? null,
    totals: aggregateMetricRows(rows),
    recentDays: rows.slice(0, 7).map((row) => ({
      date: row.metric_date,
      spend: row.spend,
      clicks: row.clicks,
      conversions: row.conversions,
    })),
    link: withAccountParam(
      `${ctx.basePath}/campaigns/${campaignId}`,
      adAccountId,
    ),
  };
};
