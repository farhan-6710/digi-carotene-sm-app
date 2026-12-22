import { DB } from "@/services/db";
import { mapMetric, toInsertRow } from "@/services/growth/adCampaignMetricMappers";
import {
  fetchDailyHistory,
  fetchDailyRows,
  fetchSpendNeighbors,
  replaceAccountRows,
} from "@/services/growth/adRowsService";

const TABLE = DB.GROWTH_AD_CAMPAIGN_DAILY_METRICS;

export async function fetchAdCampaignMetricsForAccount(adAccountId, range = {}) {
  const rows = await fetchDailyRows(TABLE, { ad_account_id: adAccountId }, range);
  return rows.map(mapMetric);
}

export async function fetchAdCampaignMetricsByCampaignId(adAccountId, campaignId) {
  const rows = await fetchDailyHistory(TABLE, { ad_account_id: adAccountId, campaign_id: campaignId });
  return rows.map(mapMetric);
}

export async function fetchAdCampaignNeighborIds(adAccountId, campaignId) {
  const { previousId, nextId } = await fetchSpendNeighbors(TABLE, "campaign_id", campaignId, { ad_account_id: adAccountId });
  return { previousCampaignId: previousId, nextCampaignId: nextId };
}

export function replaceAdCampaignMetricsForAccount(adAccountId, from, to, rows) {
  return replaceAccountRows(TABLE, adAccountId, rows.map((row) => toInsertRow(adAccountId, row)), { from, to });
}
