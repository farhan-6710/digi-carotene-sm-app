import type { Ad } from "@/features/growth-and-analytics/types/ads";

export type AdRow = {
  ad_account_id: string;
  campaign_id: string;
  adset_id: string;
  ad_id: string;
  ad_name: string;
  status: Ad["status"];
  thumbnail_url: string | null;
  primary_text: string | null;
  headline: string | null;
};

export function mapAd(row: AdRow): Ad {
  return {
    adId: row.ad_id,
    adsetId: row.adset_id,
    campaignId: row.campaign_id,
    adName: row.ad_name,
    status: row.status ?? "Active",
    thumbnailUrl: row.thumbnail_url,
    primaryText: row.primary_text,
    headline: row.headline,
  };
}

export type AdMasterInsert = {
  campaignId: string;
  adsetId: string;
  adId: string;
  adName: string;
  status: Ad["status"];
  thumbnailUrl: string | null;
  primaryText: string | null;
  headline: string | null;
};

export function toInsertRow(adAccountId: string, row: AdMasterInsert) {
  return {
    ad_account_id: adAccountId,
    campaign_id: row.campaignId,
    adset_id: row.adsetId,
    ad_id: row.adId,
    ad_name: row.adName,
    status: row.status,
    thumbnail_url: row.thumbnailUrl,
    primary_text: row.primaryText,
    headline: row.headline,
  };
}
