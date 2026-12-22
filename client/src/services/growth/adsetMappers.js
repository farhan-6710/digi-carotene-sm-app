export function toInsertRow(adAccountId, row) {
  return {
    ad_account_id: adAccountId,
    campaign_id: row.campaignId,
    adset_id: row.adsetId,
    adset_name: row.adsetName,
    status: row.status,
    performance_goal: row.performanceGoal,
    location_summary: row.locationSummary,
    age_summary: row.ageSummary,
    custom_targeting_summary: row.customTargetingSummary,
    detailed_targeting_summary: row.detailedTargetingSummary,
    placements_summary: row.placementsSummary,
  };
}
