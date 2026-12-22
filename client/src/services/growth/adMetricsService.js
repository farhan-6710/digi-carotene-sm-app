import { DB } from "@/services/db";
import { mapMetric, toInsertRow } from "@/services/growth/adMetricMappers";
import {
  fetchDailyHistory,
  fetchDailyRows,
  fetchSpendNeighbors,
  replaceAccountRows,
} from "@/services/growth/adRowsService";

const TABLE = DB.GROWTH_AD_DAILY_METRICS;

export async function fetchAdMetricsByAdset(adAccountId, adsetId, range = {}) {
  const rows = await fetchDailyRows(TABLE, { ad_account_id: adAccountId, adset_id: adsetId }, range);
  return rows.map(mapMetric);
}

export async function fetchAdMetricsByAdId(adAccountId, adId) {
  const rows = await fetchDailyHistory(TABLE, { ad_account_id: adAccountId, ad_id: adId });
  return rows.map(mapMetric);
}

export async function fetchAdNeighborIds(adAccountId, adsetId, adId) {
  const { previousId, nextId } = await fetchSpendNeighbors(TABLE, "ad_id", adId, { ad_account_id: adAccountId, adset_id: adsetId });
  return { previousAdId: previousId, nextAdId: nextId };
}

export function replaceAdMetricsForAccount(adAccountId, from, to, rows) {
  return replaceAccountRows(TABLE, adAccountId, rows.map((row) => toInsertRow(adAccountId, row)), { from, to });
}
