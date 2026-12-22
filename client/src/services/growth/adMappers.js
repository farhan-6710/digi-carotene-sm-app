export function mapAd(row) {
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

export function toInsertRow(adAccountId, row) {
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
