import { MAX_RESULTS } from "@/features/growth-and-analytics/assistant/constants/assistantTools";
import type { AssistantTool } from "@/features/growth-and-analytics/assistant/types/tools";
import {
  aggregateMetricRows,
  filterByDateRange,
} from "@/features/growth-and-analytics/assistant/utils/aggregateMetrics";
import {
  matches,
  text,
  withAccountParam,
} from "@/features/growth-and-analytics/assistant/utils/assistantToolArgs";
import {
  fetchAdCampaignMetricsByCampaignId,
  fetchAdCampaignMetricsForAccount,
} from "@/services/growth/adCampaignMetricsService";

export const listCampaigns: AssistantTool = async (_userId, args, ctx) => {
  const adAccountId = text(args, "ad_account_id");
  if (!adAccountId) return { error: "ad_account_id is required." };
  const query = text(args, "query");
  const from = text(args, "from");
  const to = text(args, "to");
  const rows = filterByDateRange(
    await fetchAdCampaignMetricsForAccount(adAccountId, { from, to }),
    from,
    to,
  );

  const byCampaign = new Map<
    string,
    { name: string; status: string; objective: string | null; rows: typeof rows }
  >();
  for (const row of rows) {
    const current = byCampaign.get(row.campaignId) ?? {
      name: row.campaignName,
      status: row.status,
      objective: row.objective,
      rows: [] as typeof rows,
    };
    current.rows.push(row);
    byCampaign.set(row.campaignId, current);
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

export const getCampaignPerformance: AssistantTool = async (_userId, args, ctx) => {
  const adAccountId = text(args, "ad_account_id");
  const campaignId = text(args, "campaign_id");
  if (!adAccountId || !campaignId) {
    return { error: "ad_account_id and campaign_id are required." };
  }
  const from = text(args, "from");
  const to = text(args, "to");
  const rows = filterByDateRange(
    await fetchAdCampaignMetricsByCampaignId(adAccountId, campaignId),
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
    name: sample.campaignName,
    status: sample.status,
    objective: sample.objective,
    from: from ?? null,
    to: to ?? null,
    totals: aggregateMetricRows(rows),
    recentDays: rows.slice(0, 7).map((row) => ({
      date: row.date,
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
