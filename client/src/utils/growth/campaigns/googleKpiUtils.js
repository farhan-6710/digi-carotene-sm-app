import { formatCompact, formatCurrency, formatNumber, formatPercent } from "@/utils/growth/shared/formatters";

const twoDecimals = (value) => Number(value.toFixed(2));
// Google sends a share as 0 to 1. An unknown share stays unknown
const toPercent = (share) => (share === null ? null : twoDecimals(share * 100));
const divide = (total, by) => (by > 0 ? total / by : null);
const orNull = (value) => (value > 0 ? value : null);

// The Google numbers of a whole campaign or of one of its days. null: not known
export function buildGoogleKpiValues(row) {
  return {
    impressions: row.impressions,
    clicks: row.clicks,
    ctr: toPercent(divide(row.clicks, row.impressions)) ?? 0,
    spend: row.spend,
    avg_cpc: divide(row.spend, row.clicks),
    conversions: row.conversions,
    conversion_value: orNull(row.conversion_value),
    cost_per_conversion: divide(row.spend, row.conversions),
    conversion_rate: toPercent(divide(row.conversions, row.clicks)),
    roas: row.conversion_value > 0 ? divide(row.conversion_value, row.spend) : null,
    search_impression_share: toPercent(row.search_impression_share),
    search_lost_is_budget: toPercent(row.search_budget_lost_impression_share),
    search_lost_is_rank: toPercent(row.search_rank_lost_impression_share),
    viewability_rate: toPercent(row.active_view_viewability),
    avg_cpm: orNull(row.cpm),
    video_views: orNull(row.video_views),
    avg_cpv: row.average_cpv,
    video_quartile: toPercent(row.video_quartile_p100_rate),
    local_shop_visits: row.local_shop_visits,
    local_website_visits: row.local_website_visits,
    local_direction_views: row.local_direction_views,
    local_calls: row.local_calls,
    local_orders: row.local_orders,
    local_menu_views: row.local_menu_views,
    local_other_actions: row.local_other_actions,
  };
}

// A Google number as text, or a dash when it is not known
export function formatGoogleKpiValue(format, value, currencyCode) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  if (format === "currency") return formatCurrency(value, currencyCode);
  if (format === "percent") return formatPercent(value);
  if (format === "compact") return formatCompact(value);
  return formatNumber(value);
}
