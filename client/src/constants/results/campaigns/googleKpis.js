// The type of a campaign, from the channel type Google sends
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

// Every number a Google campaign can show
export const GOOGLE_KPIS = {
  impressions: { id: "impressions", label: "Impressions", title: "How often it was shown", format: "compact" },
  clicks: { id: "clicks", label: "Clicks", format: "compact" },
  ctr: { id: "ctr", label: "CTR", title: "Click rate: clicks for every 100 impressions", format: "percent" },
  spend: { id: "spend", label: "Spend", format: "currency" },
  avg_cpc: { id: "avg_cpc", label: "Cost per click", format: "currency" },
  conversions: { id: "conversions", label: "Conversions", format: "number" },
  conversion_value: { id: "conversion_value", label: "Conversion value", title: "What the conversions are worth", format: "currency" },
  cost_per_conversion: { id: "cost_per_conversion", label: "Cost per conversion", format: "currency" },
  conversion_rate: { id: "conversion_rate", label: "Conversion rate", title: "Conversions for every 100 clicks", format: "percent" },
  roas: { id: "roas", label: "ROAS", title: "Return on ad spend: conversion value divided by spend", format: "number" },
  avg_cpm: { id: "avg_cpm", label: "CPM", title: "Cost of 1,000 impressions", format: "currency" },
};

// The numbers of every campaign, in order
export const GOOGLE_CORE_KPI_IDS = [
  "impressions",
  "clicks",
  "ctr",
  "spend",
  "avg_cpc",
  "conversions",
  "conversion_value",
  "cost_per_conversion",
  "conversion_rate",
  "roas",
];

// The numbers that only some campaign types have, after the ones above
export const GOOGLE_EXTRA_KPI_IDS = {
  display: ["avg_cpm"],
  demand_gen: ["avg_cpm"],
  video: ["avg_cpm"],
};
