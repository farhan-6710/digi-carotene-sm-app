import {
  googleAdsCpm,
  googleAdsMetricGet,
  googleAdsMicrosToCurrency,
  googleAdsParseInt,
  googleAdsRowHasDelivery,
} from "@/features/growth-and-analytics/utils/campaigns/googleAdsMetricMap";
import type { AdMetricInsert } from "@/services/growth/adMetricMappers";
import type { AdsetMetricInsert } from "@/services/growth/adsetMetricMappers";
import { nested } from "@/services/growth/googleAdsMasterMappers";

export function mapGoogleAdGroupMetricRows(rows: Record<string, unknown>[], toDate: string): AdsetMetricInsert[] {
  const adsetRows: AdsetMetricInsert[] = [];
  for (const row of rows) {
    const metrics = nested(row, "metrics", "metrics");
    if (!googleAdsRowHasDelivery(metrics)) continue;
    const campaign = nested(row, "campaign", "campaign");
    const adGroup = nested(row, "adGroup", "ad_group");
    const segments = nested(row, "segments", "segments");
    const campaignId = String(campaign.id ?? "").trim();
    const adsetId = String(adGroup.id ?? "").trim();
    if (!campaignId || !adsetId) continue;
    const impressions = googleAdsParseInt(
      googleAdsMetricGet(metrics, "impressions") ?? 0,
    );
    adsetRows.push({
      campaignId,
      adsetId,
      adsetName: String(adGroup.name ?? "").trim() || "Unnamed ad group",
      metricDate: String(segments.date ?? toDate).trim() || toDate,
      spend: googleAdsMicrosToCurrency(
        googleAdsMetricGet(metrics, "costMicros", "cost_micros") ?? 0,
      ),
      impressions,
      reach: impressions,
      clicks: googleAdsParseInt(googleAdsMetricGet(metrics, "clicks") ?? 0),
      cpm: googleAdsCpm(metrics),
      frequency: 0,
      conversions: Math.round(
        Number(googleAdsMetricGet(metrics, "conversions") ?? 0),
      ),
    });
  }
  return adsetRows;
}

export function mapGoogleAdMetricRows(rows: Record<string, unknown>[], toDate: string): AdMetricInsert[] {
  const adRows: AdMetricInsert[] = [];
  for (const row of rows) {
    const metrics = nested(row, "metrics", "metrics");
    if (!googleAdsRowHasDelivery(metrics)) continue;
    const campaign = nested(row, "campaign", "campaign");
    const adGroup = nested(row, "adGroup", "ad_group");
    const adGroupAd = nested(row, "adGroupAd", "ad_group_ad");
    const ad = nested(adGroupAd, "ad", "ad");
    const segments = nested(row, "segments", "segments");
    const campaignId = String(campaign.id ?? "").trim();
    const adsetId = String(adGroup.id ?? "").trim();
    const adId = String(ad.id ?? "").trim();
    if (!campaignId || !adsetId || !adId) continue;
    const impressions = googleAdsParseInt(
      googleAdsMetricGet(metrics, "impressions") ?? 0,
    );
    adRows.push({
      campaignId,
      adsetId,
      adId,
      adName: String(ad.name ?? "").trim() || "Unnamed ad",
      metricDate: String(segments.date ?? toDate).trim() || toDate,
      spend: googleAdsMicrosToCurrency(
        googleAdsMetricGet(metrics, "costMicros", "cost_micros") ?? 0,
      ),
      impressions,
      reach: impressions,
      clicks: googleAdsParseInt(googleAdsMetricGet(metrics, "clicks") ?? 0),
      cpm: googleAdsCpm(metrics),
      frequency: 0,
      conversions: Math.round(
        Number(googleAdsMetricGet(metrics, "conversions") ?? 0),
      ),
    });
  }
  return adRows;
}
