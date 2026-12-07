import type { AdMetricRow } from "@/features/growth-and-analytics/types/ads";

export type MetricRow = {
  ad_id: string;
  ad_name: string;
  adset_id: string;
  campaign_id: string;
  metric_date: string;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  cpm: number;
  frequency: number;
  conversions: number;
};

export function mapMetric(row: MetricRow): AdMetricRow {
  return {
    adId: row.ad_id,
    adName: row.ad_name,
    adsetId: row.adset_id,
    campaignId: row.campaign_id,
    spend: Number(row.spend),
    impressions: row.impressions,
    reach: row.reach,
    clicks: row.clicks,
    cpm: Number(row.cpm),
    frequency: Number(row.frequency),
    conversions: row.conversions,
    date: row.metric_date,
  };
}

export type AdMetricInsert = {
  campaignId: string;
  adsetId: string;
  adId: string;
  adName: string;
  metricDate: string;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  cpm: number;
  frequency: number;
  conversions: number;
};

export function toInsertRow(adAccountId: string, row: AdMetricInsert) {
  return {
    ad_account_id: adAccountId,
    campaign_id: row.campaignId,
    adset_id: row.adsetId,
    ad_id: row.adId,
    ad_name: row.adName,
    metric_date: row.metricDate,
    spend: row.spend,
    impressions: row.impressions,
    reach: row.reach,
    clicks: row.clicks,
    cpm: row.cpm,
    frequency: row.frequency,
    conversions: row.conversions,
  };
}
