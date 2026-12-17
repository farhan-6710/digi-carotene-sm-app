import type { AdMetricRow } from "@/features/growth-and-analytics/types/ads";
import type { AdsetMetricRow } from "@/features/growth-and-analytics/types/adsets";
import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";

/** Ad set and ad daily metrics in the campaign row shape the learning utils use. */
export function toLearningRows<Row extends AdsetMetricRow | AdMetricRow>(
  rows: Row[],
  objective: string | null,
  identify: (row: Row) => Pick<CampaignMetricRow, "campaignId" | "campaignName">,
): CampaignMetricRow[] {
  return rows.map((row) => ({
    ...identify(row),
    status: "Active",
    objective,
    spend: row.spend,
    impressions: row.impressions,
    reach: row.reach,
    clicks: row.clicks,
    cpm: row.cpm,
    frequency: row.frequency,
    conversions: row.conversions,
    conversionValue: 0,
    searchImpressionShare: null,
    searchBudgetLostImpressionShare: null,
    searchRankLostImpressionShare: null,
    activeViewViewability: null,
    videoViews: 0,
    averageCpv: null,
    videoQuartileP25Rate: null,
    videoQuartileP50Rate: null,
    videoQuartileP75Rate: null,
    videoQuartileP100Rate: null,
    localShopVisits: 0,
    localWebsiteVisits: 0,
    localDirectionViews: 0,
    localCalls: 0,
    localOrders: 0,
    localMenuViews: 0,
    localOtherActions: 0,
    date: row.date,
  }));
}
