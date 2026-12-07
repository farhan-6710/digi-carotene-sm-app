import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";
import type { GrowthDateRange } from "@/features/growth-and-analytics/types/types";
import { DB } from "@/services/db";
import { mapMetric, toInsertRow } from "@/services/growth/adCampaignMetricMappers";
import type { AdCampaignMetricInsert, MetricRow } from "@/services/growth/adCampaignMetricMappers";
import { applyMetricDateRange } from "@/services/growth/applyMetricDateRange";
import { findSpendNeighbors } from "@/services/growth/spendNeighbors";
import { supabase } from "@/services/supabaseClient";

export async function fetchAdCampaignMetricsForAccount(
  adAccountId: string,
  range: GrowthDateRange = {},
): Promise<CampaignMetricRow[]> {
  const base = supabase
    .from(DB.GROWTH_AD_CAMPAIGN_DAILY_METRICS.TABLE)
    .select(DB.GROWTH_AD_CAMPAIGN_DAILY_METRICS.SELECT)
    .eq("ad_account_id", adAccountId)
    .order("metric_date", { ascending: true });

  const { data, error } = await applyMetricDateRange(base, range, "metric_date");
  if (error) throw new Error(error.message);
  return ((data ?? []) as MetricRow[]).map(mapMetric);
}

export async function fetchAdCampaignMetricsByCampaignId(
  adAccountId: string,
  campaignId: string,
): Promise<CampaignMetricRow[]> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_CAMPAIGN_DAILY_METRICS.TABLE)
    .select(DB.GROWTH_AD_CAMPAIGN_DAILY_METRICS.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("campaign_id", campaignId)
    .order("metric_date", { ascending: false });

  if (error) throw new Error(error.message);
  return ((data ?? []) as MetricRow[]).map(mapMetric);
}

export async function fetchAdCampaignNeighborIds(
  adAccountId: string,
  campaignId: string,
): Promise<{ previousCampaignId: string | null; nextCampaignId: string | null }> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_CAMPAIGN_DAILY_METRICS.TABLE)
    .select("campaign_id, spend")
    .eq("ad_account_id", adAccountId);

  if (error) throw new Error(error.message);

  const rows = ((data ?? []) as Array<{ campaign_id: string; spend: number }>).map((row) => ({
    id: row.campaign_id,
    spend: row.spend,
  }));
  const { previousId, nextId } = findSpendNeighbors(rows, campaignId);

  return { previousCampaignId: previousId, nextCampaignId: nextId };
}

export async function replaceAdCampaignMetricsForAccount(
  adAccountId: string,
  fromDate: string,
  toDate: string,
  rows: AdCampaignMetricInsert[],
): Promise<void> {
  const { error: deleteError } = await supabase
    .from(DB.GROWTH_AD_CAMPAIGN_DAILY_METRICS.TABLE)
    .delete()
    .eq("ad_account_id", adAccountId)
    .gte("metric_date", fromDate)
    .lte("metric_date", toDate);

  if (deleteError) throw new Error(deleteError.message);
  if (rows.length === 0) return;

  const { error: insertError } = await supabase
    .from(DB.GROWTH_AD_CAMPAIGN_DAILY_METRICS.TABLE)
    .insert(rows.map((row) => toInsertRow(adAccountId, row)));

  if (insertError) throw new Error(insertError.message);
}

export async function upsertAdCampaignMetric(
  adAccountId: string,
  row: AdCampaignMetricInsert,
): Promise<void> {
  const { error } = await supabase.from(DB.GROWTH_AD_CAMPAIGN_DAILY_METRICS.TABLE).upsert(
    toInsertRow(adAccountId, row),
    { onConflict: "ad_account_id,campaign_id,metric_date" },
  );

  if (error) throw new Error(error.message);
}

export async function clearAdCampaignMetricsForAccount(
  adAccountId: string,
): Promise<void> {
  const { error } = await supabase
    .from(DB.GROWTH_AD_CAMPAIGN_DAILY_METRICS.TABLE)
    .delete()
    .eq("ad_account_id", adAccountId);

  if (error) throw new Error(error.message);
}
