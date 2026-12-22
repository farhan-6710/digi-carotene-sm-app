/** Google share metrics are stored 0–1; UI percent formatter expects 0–100. */
function shareAsPercent(value) {
  if (value === null || Number.isNaN(value)) return null;
  return Number((value * 100).toFixed(2));
}

/** Build KPI numbers from the campaign detail view (synced + computed). */
export function buildGoogleCampaignKpiValues(view) {
  const spend = view.spend;
  const clicks = view.clicks;
  const impressions = view.impressions;
  const conversions = view.conversions;
  const conversionValue = view.conversion_value;
  const ctr = view.ctr;
  const avgCpc = clicks > 0 ? spend / clicks : null;
  const costPerConversion = conversions > 0 ? spend / conversions : null;
  const conversionRate =
    clicks > 0 ? Number(((conversions / clicks) * 100).toFixed(2)) : null;
  const roas = spend > 0 && conversionValue > 0 ? conversionValue / spend : null;

  return {
    impressions,
    clicks,
    ctr,
    spend,
    avg_cpc: avgCpc,
    conversions,
    conversion_value: conversionValue > 0 ? conversionValue : null,
    cost_per_conversion: costPerConversion,
    conversion_rate: conversionRate,
    roas,
    search_impression_share: shareAsPercent(view.search_impression_share),
    search_lost_is_budget: shareAsPercent(view.search_budget_lost_impression_share),
    search_lost_is_rank: shareAsPercent(view.search_rank_lost_impression_share),
    viewability_rate: shareAsPercent(view.active_view_viewability),
    avg_cpm: view.cpm > 0 ? view.cpm : null,
    video_views: view.video_views > 0 ? view.video_views : null,
    avg_cpv: view.average_cpv,
    video_quartile: shareAsPercent(view.video_quartile_p100_rate),
    call_count: null,
    call_duration: null,
    direction_requests: null,
    local_shop_visits: view.local_shop_visits,
    local_website_visits: view.local_website_visits,
    local_direction_views: view.local_direction_views,
    local_calls: view.local_calls,
    local_orders: view.local_orders,
    local_menu_views: view.local_menu_views,
    local_other_actions: view.local_other_actions,
    quality_score: null,
    installs: null,
  };
}
