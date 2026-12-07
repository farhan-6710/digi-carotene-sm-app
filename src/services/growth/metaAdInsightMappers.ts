import { parseInsightConversions } from "@/features/growth-and-analytics/utils/meta/metaConversions";
import {
  hasAdDeliveryMetrics,
  mapCampaignStatus,
  parseMetricDecimal,
  parseMetricInt,
  parseSpend,
} from "@/features/growth-and-analytics/utils/meta/metaSyncMappers";
import { type AdCampaignMetricInsert } from "@/services/growth/adCampaignMetricMappers";
import { type AdMetricInsert } from "@/services/growth/adMetricMappers";
import { type AdsetMetricInsert } from "@/services/growth/adsetMetricMappers";
import type { AdDailyInsight, AdHierarchyInsight } from "@/services/growth/metaAdInsightsService";

export function mapCampaignInsightToInsert(
  insight: AdDailyInsight,
  statusByCampaignId: Map<string, string>,
  objectiveByCampaignId: Map<string, string | null>,
): AdCampaignMetricInsert | null {
  const campaignId = insight.campaign_id?.trim();
  const metricDate = insight.date_start?.trim();
  if (!campaignId || !metricDate) return null;
  if (!hasAdDeliveryMetrics(insight)) return null;

  return {
    campaignId,
    campaignName: insight.campaign_name?.trim() || "Unnamed campaign",
    status: mapCampaignStatus(statusByCampaignId.get(campaignId)),
    objective: objectiveByCampaignId.get(campaignId) ?? null,
    metricDate,
    spend: parseSpend(insight.spend),
    impressions: parseMetricInt(insight.impressions),
    reach: parseMetricInt(insight.reach),
    clicks: parseMetricInt(insight.clicks),
    cpm: parseMetricDecimal(insight.cpm),
    frequency: parseMetricDecimal(insight.frequency),
    conversions: parseInsightConversions(insight),
  };
}

export function mapAdsetInsightToInsert(insight: AdHierarchyInsight): AdsetMetricInsert | null {
  const adsetId = insight.adset_id?.trim();
  const campaignId = insight.campaign_id?.trim();
  const metricDate = insight.date_start?.trim();
  if (!adsetId || !campaignId || !metricDate) return null;
  if (!hasAdDeliveryMetrics(insight)) return null;

  return {
    campaignId,
    adsetId,
    adsetName: insight.adset_name?.trim() || "Unnamed ad set",
    metricDate,
    spend: parseSpend(insight.spend),
    impressions: parseMetricInt(insight.impressions),
    reach: parseMetricInt(insight.reach),
    clicks: parseMetricInt(insight.clicks),
    cpm: parseMetricDecimal(insight.cpm),
    frequency: parseMetricDecimal(insight.frequency),
    conversions: parseInsightConversions(insight),
  };
}

export function mapAdInsightToInsert(insight: AdHierarchyInsight): AdMetricInsert | null {
  const adId = insight.ad_id?.trim();
  const adsetId = insight.adset_id?.trim();
  const campaignId = insight.campaign_id?.trim();
  const metricDate = insight.date_start?.trim();
  if (!adId || !adsetId || !campaignId || !metricDate) return null;
  if (!hasAdDeliveryMetrics(insight)) return null;

  return {
    campaignId,
    adsetId,
    adId,
    adName: insight.ad_name?.trim() || "Unnamed ad",
    metricDate,
    spend: parseSpend(insight.spend),
    impressions: parseMetricInt(insight.impressions),
    reach: parseMetricInt(insight.reach),
    clicks: parseMetricInt(insight.clicks),
    cpm: parseMetricDecimal(insight.cpm),
    frequency: parseMetricDecimal(insight.frequency),
    conversions: parseInsightConversions(insight),
  };
}
