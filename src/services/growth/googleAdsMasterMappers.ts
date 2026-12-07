import { mapGoogleCampaignStatus } from "@/features/growth-and-analytics/utils/campaigns/googleAdsMetricMap";
import type { AdMasterInsert } from "@/services/growth/adMappers";
import type { AdsetMasterInsert } from "@/services/growth/adsetMappers";

/** Reads a nested object by its camelCase or snake_case key (REST returns either). */
export function nested(
  row: Record<string, unknown>,
  camel: string,
  snake: string,
): Record<string, unknown> {
  const value = row[camel] ?? row[snake];
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

export function mapGoogleAdGroupMasters(rows: Record<string, unknown>[]): AdsetMasterInsert[] {
  const adsetMasterRows: AdsetMasterInsert[] = [];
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

export function mapGoogleAdMasters(rows: Record<string, unknown>[]): AdMasterInsert[] {
  const adMasterRows: AdMasterInsert[] = [];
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
