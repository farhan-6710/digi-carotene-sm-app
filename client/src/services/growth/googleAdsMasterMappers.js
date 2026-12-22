import { mapGoogleCampaignStatus } from "@/features/growth-and-analytics/utils/campaigns/googleAdsMetricMap";

/** Reads a nested object by its camelCase or snake_case key (REST returns either). */
export function nested(row, camel, snake) {
  const value = row[camel] ?? row[snake];
  return value && typeof value === "object"
    ? value
    : {};
}

export function mapGoogleAdGroupMasters(rows) {
  const adsetMasterRows = [];
  for (const row of rows) {
    const campaign = nested(row, "campaign", "campaign");
    const adGroup = nested(row, "adGroup", "ad_group");
    const campaignId = String(campaign.id ?? "").trim();
    const adsetId = String(adGroup.id ?? "").trim();
    if (!campaignId || !adsetId) continue;
    adsetMasterRows.push({
      campaignId,
      adsetId,
      adsetName: String(adGroup.name ?? "").trim() || "Unnamed ad group",
      status: mapGoogleCampaignStatus(String(adGroup.status ?? "")),
      performanceGoal: null,
      locationSummary: null,
      ageSummary: null,
      customTargetingSummary: null,
      detailedTargetingSummary: null,
      placementsSummary: null,
    });
  }
  return adsetMasterRows;
}

export function mapGoogleAdMasters(rows) {
  const adMasterRows = [];
  for (const row of rows) {
    const campaign = nested(row, "campaign", "campaign");
    const adGroup = nested(row, "adGroup", "ad_group");
    const adGroupAd = nested(row, "adGroupAd", "ad_group_ad");
    const ad = nested(adGroupAd, "ad", "ad");
    const campaignId = String(campaign.id ?? "").trim();
    const adsetId = String(adGroup.id ?? "").trim();
    const adId = String(ad.id ?? "").trim();
    if (!campaignId || !adsetId || !adId) continue;
    adMasterRows.push({
      campaignId,
      adsetId,
      adId,
      adName: String(ad.name ?? "").trim() || "Unnamed ad",
      status: mapGoogleCampaignStatus(String(adGroupAd.status ?? "")),
      thumbnailUrl: null,
      primaryText: null,
      headline: null,
    });
  }
  return adMasterRows;
}
