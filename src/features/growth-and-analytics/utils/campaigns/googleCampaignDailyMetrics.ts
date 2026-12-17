import { GOOGLE_CAMPAIGN_KPI_DEFS } from "@/features/growth-and-analytics/constants/campaigns/googleCampaignTypeMatrix";
import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";
import type { GoogleCampaignKpiId } from "@/features/growth-and-analytics/types/googleCampaigns";
import {
  formatCompact,
  formatCurrency,
  formatNumber,
  formatPercent,
} from "@/features/growth-and-analytics/utils/shared/formatters";

const twoDecimals = (value: number) => Number(value.toFixed(2));
/** A 0–1 share from Google as a percentage; null stays null. */
const toPercent = (share: number | null) => (share === null ? null : twoDecimals(share * 100));
/** Null when there is nothing to divide by. */
const divide = (total: number, by: number) => (by > 0 ? total / by : null);
const orNull = (value: number) => (value > 0 ? value : null);

/** Format one Google daily-metric cell from a campaign day row. */
export function formatGoogleDailyMetricCell(
  row: CampaignMetricRow,
  metricId: GoogleCampaignKpiId,
  currencyCode: string,
): string {
  const values: Partial<Record<GoogleCampaignKpiId, number | null>> = {
    impressions: row.impressions,
    clicks: row.clicks,
    ctr: toPercent(divide(row.clicks, row.impressions)) ?? 0,
    spend: row.spend,
    avg_cpc: divide(row.spend, row.clicks),
    conversions: row.conversions,
    conversion_value: orNull(row.conversionValue),
    cost_per_conversion: divide(row.spend, row.conversions),
    conversion_rate: toPercent(divide(row.conversions, row.clicks)),
    roas: row.conversionValue > 0 ? divide(row.conversionValue, row.spend) : null,
    search_impression_share: toPercent(row.searchImpressionShare),
    search_lost_is_budget: toPercent(row.searchBudgetLostImpressionShare),
    search_lost_is_rank: toPercent(row.searchRankLostImpressionShare),
    viewability_rate: toPercent(row.activeViewViewability),
    avg_cpm: orNull(row.cpm),
    video_views: orNull(row.videoViews),
    avg_cpv: row.averageCpv,
    video_quartile: toPercent(row.videoQuartileP100Rate),
    local_shop_visits: row.localShopVisits,
    local_website_visits: row.localWebsiteVisits,
    local_direction_views: row.localDirectionViews,
    local_calls: row.localCalls,
    local_orders: row.localOrders,
    local_menu_views: row.localMenuViews,
    local_other_actions: row.localOtherActions,
  };

  const raw = values[metricId];
  if (raw === null || raw === undefined || Number.isNaN(raw)) return "—";

  const format = GOOGLE_CAMPAIGN_KPI_DEFS[metricId]?.format ?? "number";
  if (format === "currency") return formatCurrency(raw, currencyCode);
  if (format === "percent") return formatPercent(raw);
  if (format === "compact") return formatCompact(raw);
  return formatNumber(raw);
}
