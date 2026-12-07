import {
  googleAdsCpm,
  googleAdsMetricGet,
  googleAdsMicrosToCurrency,
  googleAdsParseInt,
  googleAdsRowHasDelivery,
  mapGoogleCampaignStatus,
} from "@/features/growth-and-analytics/utils/campaigns/googleAdsMetricMap";
import type { AdCampaignMetricInsert } from "@/services/growth/adCampaignMetricMappers";
import { nested } from "@/services/growth/googleAdsMasterMappers";

export function mapGoogleCampaignMetricRows(rows: Record<string, unknown>[], toDate: string): AdCampaignMetricInsert[] {
  const campaignRows: AdCampaignMetricInsert[] = [];
  for (const row of rows) {
    const metrics = nested(row, "metrics", "metrics");
    if (!googleAdsRowHasDelivery(metrics)) continue;
    const campaign = nested(row, "campaign", "campaign");
    const segments = nested(row, "segments", "segments");
    const campaignId = String(campaign.id ?? "").trim();
    if (!campaignId) continue;
    const channel =
      (campaign.advertisingChannelType as string | undefined) ??
      (campaign.advertising_channel_type as string | undefined) ??
      null;
    const impressions = googleAdsParseInt(
      googleAdsMetricGet(metrics, "impressions") ?? 0,
    );
    campaignRows.push({
      campaignId,
      campaignName: String(campaign.name ?? "").trim() || "Unnamed campaign",
      status: mapGoogleCampaignStatus(
        typeof campaign.status === "string" ? campaign.status : null,
      ),
      objective: channel,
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
      conversionValue:
        Math.round(
          Number(
            googleAdsMetricGet(metrics, "conversionsValue", "conversions_value") ??
              0,
          ) * 100,
        ) / 100,
    });
  }
  return campaignRows;
}
