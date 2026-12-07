import type { AdMetricRow } from "@/features/growth-and-analytics/types/ads";
import type { GrowthDateRange } from "@/features/growth-and-analytics/types/types";
import { DB } from "@/services/db";
import { mapMetric, toInsertRow } from "@/services/growth/adMetricMappers";
import type { AdMetricInsert, MetricRow } from "@/services/growth/adMetricMappers";
import { applyMetricDateRange } from "@/services/growth/applyMetricDateRange";
import { findSpendNeighbors } from "@/services/growth/spendNeighbors";
import { supabase } from "@/services/supabaseClient";

export async function fetchAdMetricsByAdset(
  adAccountId: string,
  adsetId: string,
  range: GrowthDateRange = {},
): Promise<AdMetricRow[]> {
  const base = supabase
    .from(DB.GROWTH_AD_DAILY_METRICS.TABLE)
    .select(DB.GROWTH_AD_DAILY_METRICS.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("adset_id", adsetId)
    .order("metric_date", { ascending: true });

  const { data, error } = await applyMetricDateRange(base, range, "metric_date");
  if (error) throw new Error(error.message);
  return ((data ?? []) as MetricRow[]).map(mapMetric);
}

export async function fetchAdMetricsByAdId(
  adAccountId: string,
  adId: string,
): Promise<AdMetricRow[]> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_DAILY_METRICS.TABLE)
    .select(DB.GROWTH_AD_DAILY_METRICS.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("ad_id", adId)
    .order("metric_date", { ascending: false });

  if (error) throw new Error(error.message);
  return ((data ?? []) as MetricRow[]).map(mapMetric);
}

export async function fetchAdNeighborIds(
  adAccountId: string,
  adsetId: string,
  adId: string,
): Promise<{ previousAdId: string | null; nextAdId: string | null }> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_DAILY_METRICS.TABLE)
    .select("ad_id, spend")
    .eq("ad_account_id", adAccountId)
    .eq("adset_id", adsetId);

  if (error) throw new Error(error.message);

  const rows = ((data ?? []) as Array<{ ad_id: string; spend: number }>).map((row) => ({
    id: row.ad_id,
    spend: row.spend,
  }));
  const { previousId, nextId } = findSpendNeighbors(rows, adId);

  return { previousAdId: previousId, nextAdId: nextId };
}

export async function replaceAdMetricsForAccount(
  adAccountId: string,
  fromDate: string,
  toDate: string,
  rows: AdMetricInsert[],
): Promise<void> {
  const { error: deleteError } = await supabase
    .from(DB.GROWTH_AD_DAILY_METRICS.TABLE)
    .delete()
    .eq("ad_account_id", adAccountId)
    .gte("metric_date", fromDate)
    .lte("metric_date", toDate);

  if (deleteError) throw new Error(deleteError.message);
  if (rows.length === 0) return;

  const { error: insertError } = await supabase
    .from(DB.GROWTH_AD_DAILY_METRICS.TABLE)
    .insert(rows.map((row) => toInsertRow(adAccountId, row)));

  if (insertError) throw new Error(insertError.message);
}

export async function upsertAdMetric(
  adAccountId: string,
  row: AdMetricInsert,
): Promise<void> {
  const { error } = await supabase
    .from(DB.GROWTH_AD_DAILY_METRICS.TABLE)
    .upsert(toInsertRow(adAccountId, row), {
      onConflict: "ad_account_id,ad_id,metric_date",
    });

  if (error) throw new Error(error.message);
}

export async function clearAdMetricsForAccount(adAccountId: string): Promise<void> {
  const { error } = await supabase
    .from(DB.GROWTH_AD_DAILY_METRICS.TABLE)
    .delete()
    .eq("ad_account_id", adAccountId);

  if (error) throw new Error(error.message);
}
