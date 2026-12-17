import type { AdMetricRow } from "@/features/growth-and-analytics/types/ads";
import type { GrowthDateRange } from "@/features/growth-and-analytics/types/types";
import { DB } from "@/services/db";
import { mapMetric, toInsertRow } from "@/services/growth/adMetricMappers";
import type { AdMetricInsert, MetricRow } from "@/services/growth/adMetricMappers";
import {
  fetchDailyHistory,
  fetchDailyRows,
  fetchSpendNeighbors,
  replaceAccountRows,
} from "@/services/growth/adRowsService";

const TABLE = DB.GROWTH_AD_DAILY_METRICS;

export async function fetchAdMetricsByAdset(
  adAccountId: string,
  adsetId: string,
  range: GrowthDateRange = {},
): Promise<AdMetricRow[]> {
  const rows = await fetchDailyRows<MetricRow>(TABLE, { ad_account_id: adAccountId, adset_id: adsetId }, range);
  return rows.map(mapMetric);
}

export async function fetchAdMetricsByAdId(adAccountId: string, adId: string): Promise<AdMetricRow[]> {
  const rows = await fetchDailyHistory<MetricRow>(TABLE, { ad_account_id: adAccountId, ad_id: adId });
  return rows.map(mapMetric);
}

export async function fetchAdNeighborIds(
  adAccountId: string,
  adsetId: string,
  adId: string,
): Promise<{ previousAdId: string | null; nextAdId: string | null }> {
  const { previousId, nextId } = await fetchSpendNeighbors(TABLE, "ad_id", adId, { ad_account_id: adAccountId, adset_id: adsetId });
  return { previousAdId: previousId, nextAdId: nextId };
}

export function replaceAdMetricsForAccount(
  adAccountId: string,
  from: string,
  to: string,
  rows: AdMetricInsert[],
): Promise<void> {
  return replaceAccountRows(TABLE, adAccountId, rows.map((row) => toInsertRow(adAccountId, row)), { from, to });
}
