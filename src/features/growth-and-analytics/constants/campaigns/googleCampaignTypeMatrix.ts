/**
 * Google Ads campaign-type KPI matrix from google_ads_kpi_columns.xlsx
 * (Campaign Type Matrix sheet). An "X" in the sheet = field applies.
 */

import { googleCoreKpiDefs } from "@/features/growth-and-analytics/constants/campaigns/googleCampaignKpiDefsCore";
import { googleLocalKpiDefs } from "@/features/growth-and-analytics/constants/campaigns/googleCampaignKpiDefsLocal";
import { googleReachKpiDefs } from "@/features/growth-and-analytics/constants/campaigns/googleCampaignKpiDefsReach";
import { googleTypeKpisA } from "@/features/growth-and-analytics/constants/campaigns/googleCampaignTypeKpisA";
import { googleTypeKpisB } from "@/features/growth-and-analytics/constants/campaigns/googleCampaignTypeKpisB";
import type {
  GoogleCampaignKpiDef,
  GoogleCampaignKpiId,
  GoogleCampaignTypeId,
} from "@/features/growth-and-analytics/types/googleCampaigns";

/** Channel types as stored from GAQL `campaign.advertisingChannelType`. */
export const GOOGLE_CHANNEL_TO_TYPE: Record<string, GoogleCampaignTypeId> = {
  SEARCH: "search",
  PERFORMANCE_MAX: "performance_max",
  DISPLAY: "display",
  DEMAND_GEN: "demand_gen",
  VIDEO: "video",
  SHOPPING: "shopping",
  LOCAL: "local_call",
  LOCAL_SERVICES: "local_call",
  SMART: "local_call",
  MULTI_CHANNEL: "app",
};

export const GOOGLE_CAMPAIGN_TYPE_LABEL: Record<GoogleCampaignTypeId, string> = {
  search: "Search",
  performance_max: "Performance Max",
  display: "Display",
  demand_gen: "Demand Gen",
  video: "Video",
  shopping: "Shopping",
  local_call: "Local / Call",
  app: "App",
  unknown: "Campaign",
};

export const GOOGLE_CAMPAIGN_KPI_DEFS: Record<
  GoogleCampaignKpiId,
  GoogleCampaignKpiDef
> = {
  ...googleCoreKpiDefs,
  ...googleReachKpiDefs,
  ...googleLocalKpiDefs,
};

/**
 * Matrix columns from the sheet: which KPI applies to which campaign type.
 * Order matches the spreadsheet rows.
 */
export const GOOGLE_CAMPAIGN_TYPE_KPIS: Record<
  Exclude<GoogleCampaignTypeId, "unknown">,
  GoogleCampaignKpiId[]
> = {
  ...googleTypeKpisA,
  ...googleTypeKpisB,
};
