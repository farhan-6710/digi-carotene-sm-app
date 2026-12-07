import { GOOGLE_CAMPAIGN_KPI_DEFS } from "@/features/growth-and-analytics/constants/campaigns/googleCampaignTypeMatrix";
import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";
import type { GoogleCampaignKpiId } from "@/features/growth-and-analytics/types/googleCampaigns";
import {
  formatCompact,
  formatCurrency,
  formatNumber,
  formatPercent,
} from "@/features/growth-and-analytics/utils/shared/formatters";

/** Format one Google daily-metric cell from a campaign day row. */
export function formatGoogleDailyMetricCell(
  row: CampaignMetricRow,
  metricId: GoogleCampaignKpiId,
  currencyCode: string,
): string {
  const ctr =
    row.impressions > 0
      ? Number(((row.clicks / row.impressions) * 100).toFixed(2))
      : 0;
  const avgCpc = row.clicks > 0 ? row.spend / row.clicks : null;
  const costPerConversion =
    row.conversions > 0 ? row.spend / row.conversions : null;
  const conversionRate =
    row.clicks > 0
      ? Number(((row.conversions / row.clicks) * 100).toFixed(2))
      : null;
  const roas =
    row.spend > 0 && row.conversionValue > 0
      ? row.conversionValue / row.spend
      : null;

  const values: Partial<Record<GoogleCampaignKpiId, number | null>> = {
    impressions: row.impressions,
    clicks: row.clicks,
    ctr,
    spend: row.spend,
    avg_cpc: avgCpc,
    conversions: row.conversions,
    conversion_value: row.conversionValue > 0 ? row.conversionValue : null,
    cost_per_conversion: costPerConversion,
    conversion_rate: conversionRate,
    roas,
    search_impression_share:
      row.searchImpressionShare !== null
        ? Number((row.searchImpressionShare * 100).toFixed(2))
        : null,
    search_lost_is_budget:
      row.searchBudgetLostImpressionShare !== null
        ? Number((row.searchBudgetLostImpressionShare * 100).toFixed(2))
        : null,
    search_lost_is_rank:
      row.searchRankLostImpressionShare !== null
        ? Number((row.searchRankLostImpressionShare * 100).toFixed(2))
        : null,
    viewability_rate:
      row.activeViewViewability !== null
        ? Number((row.activeViewViewability * 100).toFixed(2))
        : null,
    avg_cpm: row.cpm > 0 ? row.cpm : null,
    video_views: row.videoViews > 0 ? row.videoViews : null,
    avg_cpv: row.averageCpv,
    video_quartile:
      row.videoQuartileP100Rate !== null
        ? Number((row.videoQuartileP100Rate * 100).toFixed(2))
        : null,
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
