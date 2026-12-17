import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";
import type { GrowthDateRange } from "@/features/growth-and-analytics/types/types";
import { DB } from "@/services/db";
import { mapMetric, toInsertRow } from "@/services/growth/adCampaignMetricMappers";
import type { AdCampaignMetricInsert, MetricRow } from "@/services/growth/adCampaignMetricMappers";
import {
  fetchDailyHistory,
  fetchDailyRows,
  fetchSpendNeighbors,
  replaceAccountRows,
} from "@/services/growth/adRowsService";

const TABLE = DB.GROWTH_AD_CAMPAIGN_DAILY_METRICS;

export async function fetchAdCampaignMetricsForAccount(
  adAccountId: string,
  range: GrowthDateRange = {},
): Promise<CampaignMetricRow[]> {
  const rows = await fetchDailyRows<MetricRow>(TABLE, { ad_account_id: adAccountId }, range);
  return rows.map(mapMetric);
}

export async function fetchAdCampaignMetricsByCampaignId(adAccountId: string, campaignId: string): Promise<CampaignMetricRow[]> {
  const rows = await fetchDailyHistory<MetricRow>(TABLE, { ad_account_id: adAccountId, campaign_id: campaignId });
  return rows.map(mapMetric);
}

export async function fetchAdCampaignNeighborIds(
  adAccountId: string,
  campaignId: string,
): Promise<{ previousCampaignId: string | null; nextCampaignId: string | null }> {
  const { previousId, nextId } = await fetchSpendNeighbors(TABLE, "campaign_id", campaignId, { ad_account_id: adAccountId });
  return { previousCampaignId: previousId, nextCampaignId: nextId };
}

export function replaceAdCampaignMetricsForAccount(
  adAccountId: string,
  from: string,
  to: string,
  rows: AdCampaignMetricInsert[],
): Promise<void> {
  return replaceAccountRows(TABLE, adAccountId, rows.map((row) => toInsertRow(adAccountId, row)), { from, to });
}
