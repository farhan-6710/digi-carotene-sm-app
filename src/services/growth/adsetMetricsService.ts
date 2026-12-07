import type { AdsetMetricRow } from "@/features/growth-and-analytics/types/adsets";
import type { GrowthDateRange } from "@/features/growth-and-analytics/types/types";
import { DB } from "@/services/db";
import { mapMetric, toInsertRow } from "@/services/growth/adsetMetricMappers";
import type { AdsetMetricInsert, MetricRow } from "@/services/growth/adsetMetricMappers";
import { applyMetricDateRange } from "@/services/growth/applyMetricDateRange";
import { findSpendNeighbors } from "@/services/growth/spendNeighbors";
import { supabase } from "@/services/supabaseClient";

export async function fetchAdsetMetricsByCampaign(
  adAccountId: string,
  campaignId: string,
  range: GrowthDateRange = {},
): Promise<AdsetMetricRow[]> {
  const base = supabase
    .from(DB.GROWTH_AD_ADSET_DAILY_METRICS.TABLE)
    .select(DB.GROWTH_AD_ADSET_DAILY_METRICS.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("campaign_id", campaignId)
    .order("metric_date", { ascending: true });

  const { data, error } = await applyMetricDateRange(base, range, "metric_date");
  if (error) throw new Error(error.message);
  return ((data ?? []) as MetricRow[]).map(mapMetric);
}

export async function fetchAdsetMetricsByAdsetId(
  adAccountId: string,
  adsetId: string,
): Promise<AdsetMetricRow[]> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ADSET_DAILY_METRICS.TABLE)
    .select(DB.GROWTH_AD_ADSET_DAILY_METRICS.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("adset_id", adsetId)
    .order("metric_date", { ascending: false });

  if (error) throw new Error(error.message);
  return ((data ?? []) as MetricRow[]).map(mapMetric);
}

export async function fetchAdsetNeighborIds(
  adAccountId: string,
  campaignId: string,
  adsetId: string,
): Promise<{ previousAdsetId: string | null; nextAdsetId: string | null }> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ADSET_DAILY_METRICS.TABLE)
    .select("adset_id, spend")
    .eq("ad_account_id", adAccountId)
    .eq("campaign_id", campaignId);

  if (error) throw new Error(error.message);

  const rows = ((data ?? []) as Array<{ adset_id: string; spend: number }>).map((row) => ({
    id: row.adset_id,
    spend: row.spend,
  }));
  const { previousId, nextId } = findSpendNeighbors(rows, adsetId);

  return { previousAdsetId: previousId, nextAdsetId: nextId };
}

export async function replaceAdsetMetricsForAccount(
  adAccountId: string,
  fromDate: string,
  toDate: string,
  rows: AdsetMetricInsert[],
): Promise<void> {
  const { error: deleteError } = await supabase
    .from(DB.GROWTH_AD_ADSET_DAILY_METRICS.TABLE)
    .delete()
    .eq("ad_account_id", adAccountId)
    .gte("metric_date", fromDate)
    .lte("metric_date", toDate);

  if (deleteError) throw new Error(deleteError.message);
  if (rows.length === 0) return;

  const { error: insertError } = await supabase
    .from(DB.GROWTH_AD_ADSET_DAILY_METRICS.TABLE)
    .insert(rows.map((row) => toInsertRow(adAccountId, row)));

  if (insertError) throw new Error(insertError.message);
}

export async function upsertAdsetMetric(
  adAccountId: string,
  row: AdsetMetricInsert,
): Promise<void> {
  const { error } = await supabase
    .from(DB.GROWTH_AD_ADSET_DAILY_METRICS.TABLE)
    .upsert(toInsertRow(adAccountId, row), {
      onConflict: "ad_account_id,adset_id,metric_date",
    });

  if (error) throw new Error(error.message);
}

export async function clearAdsetMetricsForAccount(adAccountId: string): Promise<void> {
  const { error } = await supabase
    .from(DB.GROWTH_AD_ADSET_DAILY_METRICS.TABLE)
    .delete()
    .eq("ad_account_id", adAccountId);

  if (error) throw new Error(error.message);
}
