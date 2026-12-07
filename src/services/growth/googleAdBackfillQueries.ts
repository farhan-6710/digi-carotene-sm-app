import { searchGoogleAds } from "@/services/growth/googleAdsSearchService";
import { type GoogleAdsApiSession } from "@/services/growth/googleAdsService";

/** Ad groups and ads that are not removed (masters). */
export async function searchGoogleAdMasters(
  session: GoogleAdsApiSession,
): Promise<[Record<string, unknown>[], Record<string, unknown>[]]> {
  return Promise.all([
    searchGoogleAds(
      session,
      "SELECT campaign.id, ad_group.id, ad_group.name, ad_group.status FROM ad_group WHERE ad_group.status != 'REMOVED'",
    ),
    searchGoogleAds(
      session,
      "SELECT campaign.id, ad_group.id, ad_group_ad.ad.id, ad_group_ad.ad.name, ad_group_ad.status FROM ad_group_ad WHERE ad_group_ad.status != 'REMOVED'",
    ),
  ]);
}

/** Daily campaign metrics inside the date filter. */
export async function searchGoogleCampaignMetrics(
  session: GoogleAdsApiSession,
  dateFilter: string,
): Promise<Record<string, unknown>[]> {
  return searchGoogleAds(
    session,
    "SELECT campaign.id, campaign.name, campaign.status, campaign.advertising_channel_type, "
      + "segments.date, metrics.impressions, metrics.clicks, metrics.cost_micros, "
      + "metrics.conversions, metrics.conversions_value, metrics.average_cpm "
      + `FROM campaign WHERE ${dateFilter}`,
  );
}

/** Daily ad group and ad metrics inside the date filter. */
export async function searchGoogleAdGroupAndAdMetrics(
  session: GoogleAdsApiSession,
  dateFilter: string,
): Promise<[Record<string, unknown>[], Record<string, unknown>[]]> {
  return Promise.all([
    searchGoogleAds(
      session,
      "SELECT campaign.id, ad_group.id, ad_group.name, segments.date, "
        + "metrics.impressions, metrics.clicks, metrics.cost_micros, "
        + `metrics.conversions, metrics.average_cpm FROM ad_group WHERE ${dateFilter}`,
    ),
    searchGoogleAds(
      session,
      "SELECT campaign.id, ad_group.id, ad_group_ad.ad.id, ad_group_ad.ad.name, segments.date, "
        + "metrics.impressions, metrics.clicks, metrics.cost_micros, "
        + `metrics.conversions, metrics.average_cpm FROM ad_group_ad WHERE ${dateFilter}`,
    ),
  ]);
}
