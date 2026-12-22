import {
  googleAdsCpm,
  googleAdsMetricGet,
  googleAdsMicrosToCurrency,
  googleAdsParseInt,
  googleAdsRowHasDelivery,
  mapGoogleCampaignStatus,
} from "./googleNumbers";

// Turns the answers of Google Ads into rows for the database. Ad groups are saved as ad sets.
// A row without its ids, or a day on which nothing was shown, is null

const toText = (value) => String(value ?? "").trim();

// Reads a part of a row by its name, which Google writes as adGroup or ad_group
export function nested(row, camel, snake) {
  const value = row[camel] ?? row[snake];
  return value && typeof value === "object" ? value : {};
}

// The parts of a row that hold the ids, names and status
function readParts(row) {
  const adGroupAd = nested(row, "adGroupAd", "ad_group_ad");
  return {
    campaign: nested(row, "campaign", "campaign"),
    adGroup: nested(row, "adGroup", "ad_group"),
    adGroupAd,
    ad: nested(adGroupAd, "ad", "ad"),
  };
}

// The day and its numbers. Google has no reach or frequency, so the views count as reach.
// `lastDay` is used when Google leaves the day out
function toNumbers(row, lastDay) {
  const metrics = nested(row, "metrics", "metrics");
  if (!googleAdsRowHasDelivery(metrics)) return null;

  const impressions = googleAdsParseInt(googleAdsMetricGet(metrics, "impressions"));
  return {
    metric_date: toText(nested(row, "segments", "segments").date) || lastDay,
    spend: googleAdsMicrosToCurrency(googleAdsMetricGet(metrics, "costMicros", "cost_micros")),
    impressions,
    reach: impressions,
    clicks: googleAdsParseInt(googleAdsMetricGet(metrics, "clicks")),
    cpm: googleAdsCpm(metrics),
    frequency: 0,
    conversions: Math.round(Number(googleAdsMetricGet(metrics, "conversions"))),
  };
}

// One day of a campaign
export function toCampaignDay(row, lastDay) {
  const { campaign } = readParts(row);
  const campaign_id = toText(campaign.id);
  const numbers = toNumbers(row, lastDay);
  if (!campaign_id || !numbers) return null;

  const value = googleAdsMetricGet(nested(row, "metrics", "metrics"), "conversionsValue", "conversions_value");
  return {
    campaign_id,
    campaign_name: toText(campaign.name) || "Unnamed campaign",
    status: mapGoogleCampaignStatus(campaign.status),
    objective: campaign.advertisingChannelType ?? campaign.advertising_channel_type ?? null,
    ...numbers,
    conversion_value: Math.round(Number(value) * 100) / 100,
  };
}

// An ad group itself: its name and status. Google has no texts about the audience
export function toAdset(row) {
  const { campaign, adGroup } = readParts(row);
  const campaign_id = toText(campaign.id);
  const adset_id = toText(adGroup.id);
  if (!campaign_id || !adset_id) return null;

  return {
    campaign_id,
    adset_id,
    adset_name: toText(adGroup.name) || "Unnamed ad group",
    status: mapGoogleCampaignStatus(adGroup.status),
    performance_goal: null,
    location_summary: null,
    age_summary: null,
    custom_targeting_summary: null,
    detailed_targeting_summary: null,
    placements_summary: null,
  };
}

// An ad itself. Google sends no picture or texts
export function toAd(row) {
  const { campaign, adGroup, adGroupAd, ad } = readParts(row);
  const campaign_id = toText(campaign.id);
  const adset_id = toText(adGroup.id);
  const ad_id = toText(ad.id);
  if (!campaign_id || !adset_id || !ad_id) return null;

  const ad_name = toText(ad.name) || "Unnamed ad";
  const status = mapGoogleCampaignStatus(adGroupAd.status);
  return { campaign_id, adset_id, ad_id, ad_name, status, thumbnail_url: null, primary_text: null, headline: null };
}

// One day of an ad group
export function toAdsetDay(row, lastDay) {
  const adset = toAdset(row);
  const numbers = toNumbers(row, lastDay);
  if (!adset || !numbers) return null;
  return { campaign_id: adset.campaign_id, adset_id: adset.adset_id, adset_name: adset.adset_name, ...numbers };
}

// One day of an ad
export function toAdDay(row, lastDay) {
  const ad = toAd(row);
  const numbers = toNumbers(row, lastDay);
  if (!ad || !numbers) return null;
  return { campaign_id: ad.campaign_id, adset_id: ad.adset_id, ad_id: ad.ad_id, ad_name: ad.ad_name, ...numbers };
}
