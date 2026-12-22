function nullableNumber(value) {
  if (value === null || value === undefined) return null;
  return Number(value);
}

export function mapMetric(row) {
  return {
    campaignId: row.campaign_id,
    campaignName: row.campaign_name,
    status: row.status,
    objective: row.objective,
    spend: Number(row.spend),
    impressions: row.impressions,
    reach: row.reach,
    clicks: row.clicks,
    cpm: Number(row.cpm),
    frequency: Number(row.frequency),
    conversions: row.conversions,
    conversionValue: Number(row.conversion_value ?? 0),
    searchImpressionShare: nullableNumber(row.search_impression_share),
    searchBudgetLostImpressionShare: nullableNumber(
      row.search_budget_lost_impression_share,
    ),
    searchRankLostImpressionShare: nullableNumber(
      row.search_rank_lost_impression_share,
    ),
    activeViewViewability: nullableNumber(row.active_view_viewability),
    videoViews: Number(row.video_views ?? 0),
    averageCpv: nullableNumber(row.average_cpv),
    videoQuartileP25Rate: nullableNumber(row.video_quartile_p25_rate),
    videoQuartileP50Rate: nullableNumber(row.video_quartile_p50_rate),
    videoQuartileP75Rate: nullableNumber(row.video_quartile_p75_rate),
    videoQuartileP100Rate: nullableNumber(row.video_quartile_p100_rate),
    localShopVisits: Number(row.local_shop_visits ?? 0),
    localWebsiteVisits: Number(row.local_website_visits ?? 0),
    localDirectionViews: Number(row.local_direction_views ?? 0),
    localCalls: Number(row.local_calls ?? 0),
    localOrders: Number(row.local_orders ?? 0),
    localMenuViews: Number(row.local_menu_views ?? 0),
    localOtherActions: Number(row.local_other_actions ?? 0),
    date: row.metric_date,
  };
}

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
