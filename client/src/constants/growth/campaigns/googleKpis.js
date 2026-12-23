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
  impressions: { id: "impressions", label: "Impressions", format: "compact" },
  clicks: { id: "clicks", label: "Clicks", format: "compact" },
  ctr: { id: "ctr", label: "CTR", format: "percent" },
  spend: { id: "spend", label: "Cost", format: "currency" },
  avg_cpc: { id: "avg_cpc", label: "Avg. CPC", format: "currency" },
  conversions: { id: "conversions", label: "Conversions", format: "number" },
  conversion_value: { id: "conversion_value", label: "Conversion value", format: "currency" },
  cost_per_conversion: { id: "cost_per_conversion", label: "Cost / conversion", format: "currency" },
  conversion_rate: { id: "conversion_rate", label: "Conversion rate", format: "percent" },
  roas: { id: "roas", label: "ROAS", format: "number" },
  search_impression_share: { id: "search_impression_share", label: "Search impression share", format: "percent" },
  search_lost_is_budget: { id: "search_lost_is_budget", label: "Search lost IS (budget)", format: "percent" },
  search_lost_is_rank: { id: "search_lost_is_rank", label: "Search lost IS (rank)", format: "percent" },
  viewability_rate: { id: "viewability_rate", label: "Viewability rate", format: "percent" },
  avg_cpm: { id: "avg_cpm", label: "Avg. CPM", format: "currency" },
  video_views: { id: "video_views", label: "Video views", format: "compact" },
  avg_cpv: { id: "avg_cpv", label: "Avg. CPV", format: "currency" },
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
