import type { Adset } from "@/features/growth-and-analytics/types/adsets";

export type AdsetRow = {
  ad_account_id: string;
  campaign_id: string;
  adset_id: string;
  adset_name: string;
  status: Adset["status"];
  performance_goal: string | null;
  location_summary: string | null;
  age_summary: string | null;
  custom_targeting_summary: string | null;
  detailed_targeting_summary: string | null;
  placements_summary: string | null;
};

export function mapAdset(row: AdsetRow): Adset {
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

export type AdsetMasterInsert = {
  campaignId: string;
  adsetId: string;
  adsetName: string;
  status: Adset["status"];
  performanceGoal: string | null;
  locationSummary: string | null;
  ageSummary: string | null;
  customTargetingSummary: string | null;
  detailedTargetingSummary: string | null;
  placementsSummary: string | null;
};

export function toInsertRow(adAccountId: string, row: AdsetMasterInsert) {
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
