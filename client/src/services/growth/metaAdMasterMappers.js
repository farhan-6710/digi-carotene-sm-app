import { mapMetaAdsetSummaries } from "@/features/growth-and-analytics/utils/campaigns/adMetaParsing";
import { mapCampaignStatus } from "@/features/growth-and-analytics/utils/meta/metaSyncMappers";

export function mapMetaAdsetToInsert(adset) {
  const adsetId = adset.id?.trim();
  const campaignId = adset.campaign_id?.trim();
  if (!adsetId || !campaignId) return null;

  const summaries = mapMetaAdsetSummaries(adset);

  return {
    campaignId,
    adsetId,
    adsetName: adset.name?.trim() || "Unnamed ad set",
    status: mapCampaignStatus(adset.status),
    performanceGoal: summaries.performanceGoal,
    locationSummary: summaries.locationSummary,
    ageSummary: summaries.ageSummary,
    customTargetingSummary: summaries.customTargetingSummary,
    detailedTargetingSummary: summaries.detailedTargetingSummary,
    placementsSummary: summaries.placementsSummary,
  };
}

export function mapMetaAdToInsert(ad) {
  const adId = ad.id?.trim();
  const adsetId = ad.adset_id?.trim();
  const campaignId = ad.campaign_id?.trim();
  if (!adId || !adsetId || !campaignId) return null;

  const creative = ad.creative;

  return {
    campaignId,
    adsetId,
    adId,
    adName: ad.name?.trim() || "Unnamed ad",
    status: mapCampaignStatus(ad.status),
    thumbnailUrl: creative?.thumbnail_url?.trim() || null,
    primaryText: creative?.body?.trim() || null,
    headline: creative?.title?.trim() || null,
  };
}
