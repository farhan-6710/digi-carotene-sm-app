export function mapAdset(row) {
  return {
    adsetId: row.adset_id,
    campaignId: row.campaign_id,
    adsetName: row.adset_name,
    status: row.status ?? "Active",
    performanceGoal: row.performance_goal,
    locationSummary: row.location_summary,
    ageSummary: row.age_summary,
    customTargetingSummary: row.custom_targeting_summary,
    detailedTargetingSummary: row.detailed_targeting_summary,
    placementsSummary: row.placements_summary,
  };
}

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
