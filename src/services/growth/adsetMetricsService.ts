import type { AdsetMetricRow } from "@/features/growth-and-analytics/types/adsets";
import type { GrowthDateRange } from "@/features/growth-and-analytics/types/types";
import { DB } from "@/services/db";
import { mapMetric, toInsertRow } from "@/services/growth/adsetMetricMappers";
import type { AdsetMetricInsert, MetricRow } from "@/services/growth/adsetMetricMappers";
import {
  fetchDailyHistory,
  fetchDailyRows,
  fetchSpendNeighbors,
  replaceAccountRows,
} from "@/services/growth/adRowsService";

const TABLE = DB.GROWTH_AD_ADSET_DAILY_METRICS;

export async function fetchAdsetMetricsByCampaign(
  adAccountId: string,
  campaignId: string,
  range: GrowthDateRange = {},
): Promise<AdsetMetricRow[]> {
  const rows = await fetchDailyRows<MetricRow>(TABLE, { ad_account_id: adAccountId, campaign_id: campaignId }, range);
  return rows.map(mapMetric);
}

export async function fetchAdsetMetricsByAdsetId(adAccountId: string, adsetId: string): Promise<AdsetMetricRow[]> {
  const rows = await fetchDailyHistory<MetricRow>(TABLE, { ad_account_id: adAccountId, adset_id: adsetId });
  return rows.map(mapMetric);
}

export async function fetchAdsetNeighborIds(
  adAccountId: string,
  campaignId: string,
  adsetId: string,
): Promise<{ previousAdsetId: string | null; nextAdsetId: string | null }> {
  const { previousId, nextId } = await fetchSpendNeighbors(TABLE, "adset_id", adsetId, { ad_account_id: adAccountId, campaign_id: campaignId });
  return { previousAdsetId: previousId, nextAdsetId: nextId };
}

export function replaceAdsetMetricsForAccount(
  adAccountId: string,
  from: string,
  to: string,
  rows: AdsetMetricInsert[],
): Promise<void> {
  return replaceAccountRows(TABLE, adAccountId, rows.map((row) => toInsertRow(adAccountId, row)), { from, to });
}
