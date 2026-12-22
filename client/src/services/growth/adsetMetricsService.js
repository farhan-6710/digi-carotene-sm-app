import { DB } from "@/services/db";
import { mapMetric, toInsertRow } from "@/services/growth/adsetMetricMappers";
import {
  fetchDailyHistory,
  fetchDailyRows,
  fetchSpendNeighbors,
  replaceAccountRows,
} from "@/services/growth/adRowsService";

const TABLE = DB.GROWTH_AD_ADSET_DAILY_METRICS;

export async function fetchAdsetMetricsByCampaign(adAccountId, campaignId, range = {}) {
  const rows = await fetchDailyRows(TABLE, { ad_account_id: adAccountId, campaign_id: campaignId }, range);
  return rows.map(mapMetric);
}

export async function fetchAdsetMetricsByAdsetId(adAccountId, adsetId) {
  const rows = await fetchDailyHistory(TABLE, { ad_account_id: adAccountId, adset_id: adsetId });
  return rows.map(mapMetric);
}

export async function fetchAdsetNeighborIds(adAccountId, campaignId, adsetId) {
  const { previousId, nextId } = await fetchSpendNeighbors(TABLE, "adset_id", adsetId, { ad_account_id: adAccountId, campaign_id: campaignId });
  return { previousAdsetId: previousId, nextAdsetId: nextId };
}

export function replaceAdsetMetricsForAccount(adAccountId, from, to, rows) {
  return replaceAccountRows(TABLE, adAccountId, rows.map((row) => toInsertRow(adAccountId, row)), { from, to });
}
