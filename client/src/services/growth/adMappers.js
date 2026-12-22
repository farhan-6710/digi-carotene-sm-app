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
