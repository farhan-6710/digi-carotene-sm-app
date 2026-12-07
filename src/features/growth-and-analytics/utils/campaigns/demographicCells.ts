import {
  CAMPAIGN_DEMOGRAPHIC_AGE_ORDER,
  CAMPAIGN_DEMOGRAPHIC_GENDER_ORDER,
  campaignDemographicGenderLabels,
  campaignPlacementLabels,
} from "@/features/growth-and-analytics/constants/campaigns/campaignDemographicBreakdown";
import type { CampaignDemographicMetric } from "@/features/growth-and-analytics/types/demographics";
import {
  parseConversionsForTypes,
  parseInsightConversions,
} from "@/features/growth-and-analytics/utils/meta/metaConversions";
import {
  hasAdDeliveryMetrics,
  parseMetricDecimal,
  parseMetricInt,
  parseSpend,
} from "@/features/growth-and-analytics/utils/meta/metaSyncMappers";
import type { AdDemographicInsight } from "@/services/growth/metaAdBreakdownService";

export type DemographicCell = {
  age: string | null;
  gender: string | null;
  placement: string | null;
  metrics: CampaignDemographicMetric;
};

export const EMPTY_METRIC: CampaignDemographicMetric = {
  spend: 0,
  impressions: 0,
  reach: 0,
  clicks: 0,
  cpm: 0,
  frequency: 0,
  conversions: 0,
};

export function formatGenderLabel(gender: string): string {
  return campaignDemographicGenderLabels[gender] ?? gender;
}

export function formatPlacementLabel(placement: string): string {
  return (
    campaignPlacementLabels[placement] ??
    placement
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  );
}

export function parseCell(
  insight: AdDemographicInsight,
  resultActionTypes?: Set<string>,
): DemographicCell | null {
  // Placement can't return `results`, so count only the campaign's true result
  // action types from `actions` — otherwise summing all action groups inflates
  // the per-placement totals beyond the real Results count.
  const conversions =
    resultActionTypes && resultActionTypes.size > 0
      ? parseConversionsForTypes(insight.actions, resultActionTypes)
      : parseInsightConversions(insight);
  if (!hasAdDeliveryMetrics(insight) && conversions === 0) return null;

  const reach = parseMetricInt(insight.reach);
  const impressions = parseMetricInt(insight.impressions);
  const frequencyFromApi = parseMetricDecimal(insight.frequency);

  return {
    age: insight.age?.trim() ?? null,
    gender: insight.gender?.trim().toLowerCase() ?? null,
    placement: insight.platform_position?.trim().toLowerCase() ?? null,
    metrics: {
      spend: parseSpend(insight.spend),
      impressions,
      reach,
      clicks: parseMetricInt(insight.clicks),
      cpm: parseMetricDecimal(insight.cpm),
      frequency:
        frequencyFromApi > 0
          ? frequencyFromApi
          : reach > 0
            ? Number((impressions / reach).toFixed(2))
            : 0,
      conversions,
    },
  };
}

export function sumMetrics(cells: DemographicCell[]): CampaignDemographicMetric {
  const reach = cells.reduce((sum, cell) => sum + cell.metrics.reach, 0);
  const impressions = cells.reduce((sum, cell) => sum + cell.metrics.impressions, 0);
  const clicks = cells.reduce((sum, cell) => sum + cell.metrics.clicks, 0);
  const spend = cells.reduce((sum, cell) => sum + cell.metrics.spend, 0);

  return {
    spend,
    impressions,
    reach,
    clicks,
    cpm: impressions > 0 ? Number(((spend / impressions) * 1000).toFixed(2)) : 0,
    frequency: reach > 0 ? Number((impressions / reach).toFixed(2)) : 0,
    conversions: cells.reduce((sum, cell) => sum + cell.metrics.conversions, 0),
  };
}

export function sortAges(ages: string[]): string[] {
  const order = CAMPAIGN_DEMOGRAPHIC_AGE_ORDER as readonly string[];
  const known = order.filter((age) => ages.includes(age));
  const unknown = ages.filter((age) => !order.includes(age)).sort();
  return [...known, ...unknown];
}

export function sortGenders(genders: string[]): string[] {
  const order = CAMPAIGN_DEMOGRAPHIC_GENDER_ORDER as readonly string[];
  const known = order.filter((gender) => genders.includes(gender));
  const unknown = genders.filter((gender) => !order.includes(gender)).sort();
  return [...known, ...unknown];
}
