import { getAllRows } from "../lib/getAllRows";

const SAVE_SIZE = 500;
const DELETE_SIZE = 200;

// Replaces stored rows with the ones just loaded. The new rows go in first, over the old ones with the same `key`
// (a unique index), and only then the rows that are no longer there go out. So when the database refuses something,
// the old numbers are still there. `owner` says whose rows these are, and `days` that only rows from
// `days.from` to `days.to` are replaced
export async function replaceRows(supabase, { table, key, owner, days, dayColumn }, rows) {
  const newIds = new Set();
  for (let start = 0; start < rows.length; start += SAVE_SIZE) {
    const part = rows.slice(start, start + SAVE_SIZE).map((row) => ({ ...owner, ...row }));
    const { data } = await supabase.from(table).upsert(part, { onConflict: key }).select("id").throwOnError();
    data.forEach(({ id }) => newIds.add(id));
  }

  const query = supabase.from(table).select("id").match(owner);
  if (days) query.gte(dayColumn, days.from).lte(dayColumn, days.to);
  const stored = await getAllRows(query.order("id"));
  const oldIds = stored.map(({ id }) => id).filter((id) => !newIds.has(id));
  for (let start = 0; start < oldIds.length; start += DELETE_SIZE) {
    await supabase
      .from(table)
      .delete()
      .in("id", oldIds.slice(start, start + DELETE_SIZE))
      .throwOnError();
  }
}

// Saves everything a sync of an ad account loaded, one table after the other
export async function saveAdRows(supabase, adAccountId, days, { adsets, ads, campaignDays, adsetDays, adDays }) {
  const owner = { ad_account_id: adAccountId };
  const inDays = { owner, days, dayColumn: "metric_date" };
  const save = (table, rows) => replaceRows(supabase, table, rows);

  await save({ table: "dc_growth_adsets", key: "ad_account_id,adset_id", owner }, adsets);
  await save({ table: "dc_growth_ads", key: "ad_account_id,ad_id", owner }, ads);
  await save(
    { table: "dc_growth_campaign_daily_metrics", key: "ad_account_id,campaign_id,metric_date", ...inDays },
    campaignDays,
  );
  await save({ table: "dc_growth_adset_daily_metrics", key: "ad_account_id,adset_id,metric_date", ...inDays }, adsetDays);
  await save({ table: "dc_growth_ad_daily_metrics", key: "ad_account_id,ad_id,metric_date", ...inDays }, adDays);
}
