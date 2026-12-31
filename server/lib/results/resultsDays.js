import { getAllRows } from "../getAllRows";

// The stored numbers of each day, and their columns
const SHARED_COLUMNS = `campaign_id, metric_date, spend, impressions, reach, clicks, cpm, frequency, conversions`;
export const CAMPAIGN_DAYS = {
  table: "dc_growth_campaign_daily_metrics",
  columns: `${SHARED_COLUMNS}, campaign_name, status, objective, conversion_value`,
};
export const ADSET_DAYS = {
  table: "dc_growth_adset_daily_metrics",
  columns: `${SHARED_COLUMNS}, adset_id, adset_name`,
};
export const AD_DAYS = {
  table: "dc_growth_ad_daily_metrics",
  columns: `${SHARED_COLUMNS}, adset_id, ad_id, ad_name`,
};

const TEXT_COLUMNS = [
  "campaign_id", "campaign_name", "adset_id", "adset_name", "ad_id", "ad_name", "status", "objective", "metric_date",
];

const toNumber = (column, value) => (TEXT_COLUMNS.includes(column) ? value : Number(value ?? 0));

// The database may send a number as text. This is the only place that turns it into a number
const toNumbers = (day) =>
  Object.fromEntries(Object.entries(day).map(([column, value]) => [column, toNumber(column, value)]));

// Every stored day that matches the filters, oldest first unless `newestFirst`. `from` and `to` are both included
export async function getDays(supabase, { table, columns }, filters, { from, to, newestFirst = false } = {}) {
  const query = supabase.from(table).select(columns).match(filters);
  if (from) query.gte("metric_date", from);
  if (to) query.lte("metric_date", to);
  const days = await getAllRows(query.order("metric_date", { ascending: !newestFirst }).order("id"));
  return days.map(toNumbers);
}
