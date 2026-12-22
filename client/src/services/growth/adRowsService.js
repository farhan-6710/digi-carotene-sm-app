import { applyMetricDateRange } from "@/services/growth/applyMetricDateRange";
import { findSpendNeighbors } from "@/services/growth/spendNeighbors";
import { supabase } from "@/services/supabaseClient";

/**
 * Queries shared by the campaign, ad set and ad tables. `filters` are column → value, always
 * with `ad_account_id`.
 */

/** Daily metrics inside a date range, oldest first. */
export async function fetchDailyRows(table, filters, range) {
  const base = supabase
    .from(table.TABLE)
    .select(table.SELECT)
    .match(filters)
    .order("metric_date", { ascending: true });
  const { data, error } = await applyMetricDateRange(base, range, "metric_date");
  if (error) throw new Error(error.message);
  return data ?? [];
}

/** Every stored day, newest first. */
export async function fetchDailyHistory(table, filters) {
  const { data, error } = await supabase
    .from(table.TABLE)
    .select(table.SELECT)
    .match(filters)
    .order("metric_date", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

/** The campaign, ad set or ad just above and below this one by total spend. */
export async function fetchSpendNeighbors(table, idColumn, id, filters) {
  const { data, error } = await supabase.from(table.TABLE).select(`${idColumn}, spend`).match(filters);
  if (error) throw new Error(error.message);
  const rows = data ?? [];
  return findSpendNeighbors(rows.map((row) => ({ id: String(row[idColumn]), spend: Number(row.spend) })), id);
}

/** Replaces an account's rows: all of them, or only the days in `dates`. */
export async function replaceAccountRows(table, adAccountId, rows, dates) {
  let stale = supabase.from(table.TABLE).delete().eq("ad_account_id", adAccountId);
  if (dates) stale = stale.gte("metric_date", dates.from).lte("metric_date", dates.to);
  const { error: deleteError } = await stale;
  if (deleteError) throw new Error(deleteError.message);
  if (rows.length === 0) return;

  const { error: insertError } = await supabase.from(table.TABLE).insert(rows);
  if (insertError) throw new Error(insertError.message);
}
