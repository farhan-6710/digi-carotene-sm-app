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
  search_impression_share: { id: "search_impression_share", label: "Search impression share", title: "How often it was shown, out of every time it could have been", format: "percent" },
  search_lost_is_budget: { id: "search_lost_is_budget", label: "Lost to budget", title: "Searches where it was not shown because the budget was too low", format: "percent" },
  search_lost_is_rank: { id: "search_lost_is_rank", label: "Lost to rank", title: "Searches where it was not shown because others ranked higher", format: "percent" },
  viewability_rate: { id: "viewability_rate", label: "Viewability rate", title: "How often it was really in view", format: "percent" },
  avg_cpm: { id: "avg_cpm", label: "CPM", title: "Cost of 1,000 impressions", format: "currency" },
  video_views: { id: "video_views", label: "Video views", format: "compact" },
  avg_cpv: { id: "avg_cpv", label: "Cost per view", format: "currency" },
  video_quartile: { id: "video_quartile", label: "Video completion (100%)", format: "percent" },
  local_shop_visits: { id: "local_shop_visits", label: "Shop visits", format: "compact" },
  local_website_visits: { id: "local_website_visits", label: "Local website visits", format: "compact" },
  local_direction_views: { id: "local_direction_views", label: "Direction views", format: "compact" },
  local_calls: { id: "local_calls", label: "Local action calls", format: "compact" },
  local_orders: { id: "local_orders", label: "Local action orders", format: "compact" },
  local_menu_views: { id: "local_menu_views", label: "Menu views", format: "compact" },
  local_other_actions: { id: "local_other_actions", label: "Other local actions", format: "compact" },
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
  search: ["search_impression_share", "search_lost_is_budget", "search_lost_is_rank"],
  display: ["viewability_rate", "avg_cpm"],
  demand_gen: ["avg_cpm"],
  video: ["avg_cpm", "video_views", "avg_cpv", "video_quartile"],
  shopping: ["search_impression_share"],
  local_call: [
    "local_shop_visits",
    "local_website_visits",
    "local_direction_views",
    "local_calls",
    "local_orders",
    "local_menu_views",
    "local_other_actions",
  ],
};
