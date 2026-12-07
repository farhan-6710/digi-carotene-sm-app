import { META_API_VERSION } from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { type MetaSyncRange } from "@/features/growth-and-analytics/utils/meta/metaSyncRanges";
import { AD_INSIGHT_METRIC_FIELDS } from "@/services/growth/metaAdInsightsService";
import type { AdDailyInsight } from "@/services/growth/metaAdInsightsService";
import { graphGetAll } from "@/services/growth/metaService";

export type AdDemographicInsight = AdDailyInsight & {
  age?: string;
  gender?: string;
  platform_position?: string;
  publisher_platform?: string;
};

export type AdBreakdownScope = {
  level: "campaign" | "adset" | "ad";
  id: string;
};

export async function fetchAdBreakdownInsights(
  adAccountId: string,
  accessToken: string,
  range: Pick<MetaSyncRange, "from" | "to">,
  scope: AdBreakdownScope,
  breakdowns: string,
): Promise<AdDemographicInsight[]> {
  const id = adAccountId.startsWith("act_") ? adAccountId : `act_${adAccountId}`;
  const timeRange = JSON.stringify({ since: range.from, until: range.to });
  const filtering = JSON.stringify([
    { field: `${scope.level}.id`, operator: "IN", value: [scope.id] },
  ]);

  // Meta (#100): the `results` field applies an internal action_type breakdown
  // that placement breakdowns reject, so for placement we drop `results` (and
  // the unified attribution flag) but keep `actions` — conversions fall back to
  // it in parseInsightConversions.
  const isDeliveryPlacement =
    breakdowns.includes("platform_position") ||
    breakdowns.includes("publisher_platform");

  const params: Record<string, string> = {
    fields: isDeliveryPlacement
      ? "spend,impressions,reach,clicks,cpm,frequency,actions"
      : AD_INSIGHT_METRIC_FIELDS,
    time_range: timeRange,
    level: scope.level,
    filtering,
    access_token: accessToken,
  };

  // An empty breakdown fetches scope-level totals (used to read the true
  // "Results" action type so placement conversions reconcile).
  if (breakdowns) {
    params.breakdowns = breakdowns;
  }

  if (!isDeliveryPlacement) {
    params.use_unified_attribution_setting = "true";
  }

  return graphGetAll<AdDemographicInsight>(
    META_API_VERSION.ads,
    `${id}/insights`,
    params,
  );
}
