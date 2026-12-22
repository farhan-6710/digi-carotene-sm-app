import { getAllRows } from "./getAllRows";

// The stored numbers of each day, and their columns
const SHARED_COLUMNS = `campaign_id, metric_date, spend, impressions, reach, clicks, cpm, frequency, conversions`;
export const CAMPAIGN_DAYS = {
  table: "growth_ad_campaign_daily_metrics",
  columns: `${SHARED_COLUMNS}, campaign_name, status, objective, conversion_value, search_impression_share,
    search_budget_lost_impression_share, search_rank_lost_impression_share, active_view_viewability, video_views,
    average_cpv, video_quartile_p25_rate, video_quartile_p50_rate, video_quartile_p75_rate, video_quartile_p100_rate,
    local_shop_visits, local_website_visits, local_direction_views, local_calls, local_orders, local_menu_views,
    local_other_actions`,
};
export const ADSET_DAYS = {
  table: "growth_ad_adset_daily_metrics",
  columns: `${SHARED_COLUMNS}, adset_id, adset_name`,
};
export const AD_DAYS = {
  table: "growth_ad_daily_metrics",
  columns: `${SHARED_COLUMNS}, adset_id, ad_id, ad_name`,
};

const TEXT_COLUMNS = [
  "campaign_id", "campaign_name", "adset_id", "adset_name", "ad_id", "ad_name", "status", "objective", "metric_date",
];

// Google leaves these empty when it does not know them, which is not the same as 0
const MAY_BE_EMPTY = [
  "search_impression_share", "search_budget_lost_impression_share", "search_rank_lost_impression_share",
  "active_view_viewability", "average_cpv", "video_quartile_p25_rate", "video_quartile_p50_rate",
  "video_quartile_p75_rate", "video_quartile_p100_rate",
];

function toNumber(column, value) {
  if (TEXT_COLUMNS.includes(column)) return value;
  if (value === null && MAY_BE_EMPTY.includes(column)) return null;
  return Number(value ?? 0);
}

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
