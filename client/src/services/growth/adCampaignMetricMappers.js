export function toInsertRow(adAccountId, row) {
  return {
    ad_account_id: adAccountId,
    campaign_id: row.campaignId,
    campaign_name: row.campaignName,
    status: row.status,
    objective: row.objective,
    metric_date: row.metricDate,
    spend: row.spend,
    impressions: row.impressions,
    reach: row.reach,
    clicks: row.clicks,
    cpm: row.cpm,
    frequency: row.frequency,
    conversions: row.conversions,
    conversion_value: row.conversionValue ?? 0,
  };
}
