import { describeAdset } from "./metaAdsetTexts";
import { hasAdDeliveryMetrics, mapCampaignStatus, parseMetricDecimal, parseMetricInt, parseSpend } from "./metaNumbers";
import { parseInsightConversions } from "./metaResults";

// Turns the answers of Meta Ads into rows for the database. A row without its ids is null

// The numbers of one row from Meta
export function toNumbers(insight) {
  return {
    spend: parseSpend(insight.spend),
    impressions: parseMetricInt(insight.impressions),
    reach: parseMetricInt(insight.reach),
    clicks: parseMetricInt(insight.clicks),
    cpm: parseMetricDecimal(insight.cpm),
    frequency: parseMetricDecimal(insight.frequency),
    conversions: parseInsightConversions(insight),
  };
}

// One day of a campaign. `campaigns` is the list from Meta, for the status and the goal
export function toCampaignDay(insight, campaigns) {
  const campaign_id = insight.campaign_id?.trim();
  const metric_date = insight.date_start?.trim();
  if (!campaign_id || !metric_date || !hasAdDeliveryMetrics(insight)) return null;

  const campaign = campaigns.find((one) => one.id === campaign_id);
  return {
    campaign_id,
    campaign_name: insight.campaign_name?.trim() || "Unnamed campaign",
    status: mapCampaignStatus(campaign?.status),
    objective: campaign?.objective ?? null,
    metric_date,
    ...toNumbers(insight),
    conversion_value: 0,
  };
}

// One day of an ad set
export function toAdsetDay(insight) {
  const adset_id = insight.adset_id?.trim();
  const campaign_id = insight.campaign_id?.trim();
  const metric_date = insight.date_start?.trim();
  if (!adset_id || !campaign_id || !metric_date || !hasAdDeliveryMetrics(insight)) return null;

  const adset_name = insight.adset_name?.trim() || "Unnamed ad set";
  return { campaign_id, adset_id, adset_name, metric_date, ...toNumbers(insight) };
}

// One day of an ad
export function toAdDay(insight) {
  const ad_id = insight.ad_id?.trim();
  const adset_id = insight.adset_id?.trim();
  const campaign_id = insight.campaign_id?.trim();
  const metric_date = insight.date_start?.trim();
  if (!ad_id || !adset_id || !campaign_id || !metric_date || !hasAdDeliveryMetrics(insight)) return null;

  const ad_name = insight.ad_name?.trim() || "Unnamed ad";
  return { campaign_id, adset_id, ad_id, ad_name, metric_date, ...toNumbers(insight) };
}

// An ad set itself: its name, status and audience
export function toAdset(adset) {
  const adset_id = adset.id?.trim();
  const campaign_id = adset.campaign_id?.trim();
  if (!adset_id || !campaign_id) return null;

  return {
    campaign_id,
    adset_id,
    adset_name: adset.name?.trim() || "Unnamed ad set",
    status: mapCampaignStatus(adset.status),
    ...describeAdset(adset),
  };
}

// An ad itself: its name, status, picture and texts
export function toAd(ad) {
  const ad_id = ad.id?.trim();
  const adset_id = ad.adset_id?.trim();
  const campaign_id = ad.campaign_id?.trim();
  if (!ad_id || !adset_id || !campaign_id) return null;

  return {
    campaign_id,
    adset_id,
    ad_id,
    ad_name: ad.name?.trim() || "Unnamed ad",
    status: mapCampaignStatus(ad.status),
    thumbnail_url: ad.creative?.thumbnail_url?.trim() || null,
    primary_text: ad.creative?.body?.trim() || null,
    headline: ad.creative?.title?.trim() || null,
  };
}
