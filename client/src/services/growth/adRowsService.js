import { supabase } from "@/services/supabaseClient";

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
