/**
 * Google Ads campaign-type KPI matrix from google_ads_kpi_columns.xlsx
 * (Campaign Type Matrix sheet). An "X" in the sheet = field applies.
 */

import { googleCoreKpiDefs } from "@/constants/growth/campaigns/googleCampaignKpiDefsCore";
import { googleLocalKpiDefs } from "@/constants/growth/campaigns/googleCampaignKpiDefsLocal";
import { googleReachKpiDefs } from "@/constants/growth/campaigns/googleCampaignKpiDefsReach";
import { googleTypeKpisA } from "@/constants/growth/campaigns/googleCampaignTypeKpisA";
import { googleTypeKpisB } from "@/constants/growth/campaigns/googleCampaignTypeKpisB";

/** Channel types as stored from GAQL `campaign.advertisingChannelType`. */
export const GOOGLE_CHANNEL_TO_TYPE = {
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

export const GOOGLE_CAMPAIGN_TYPE_LABEL = {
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

export const GOOGLE_CAMPAIGN_KPI_DEFS = {
  ...googleCoreKpiDefs,
  ...googleReachKpiDefs,
  ...googleLocalKpiDefs,
};

/**
 * Matrix columns from the sheet: which KPI applies to which campaign type.
 * Order matches the spreadsheet rows.
 */
export const GOOGLE_CAMPAIGN_TYPE_KPIS = {
  ...googleTypeKpisA,
  ...googleTypeKpisB,
};
