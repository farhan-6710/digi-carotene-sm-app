/** Fixed KPI summary rows on Google campaign detail (no picker). */
export const GOOGLE_CAMPAIGN_SUMMARY_KPI_IDS = [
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

/** localStorage keys for daily metric column visibility + order. */
export const META_DAILY_METRICS_COLUMNS_STORAGE_KEY =
  "dc.growth.daily-metrics.columns.meta";
export const GOOGLE_DAILY_METRICS_COLUMNS_STORAGE_KEY =
  "dc.growth.daily-metrics.columns.google";

/** Default daily columns — Google (same 5 + Avg. CPC). */
export const DAILY_METRICS_DEFAULT_COLUMN_IDS = [
  "spend",
  "impressions",
  "clicks",
  "ctr",
  "conversions",
  "avg_cpc",
];

/** Default daily columns — Meta (same 5 + Reach). */
export const META_DAILY_METRICS_DEFAULT_COLUMN_IDS = [
  "spend",
  "impressions",
  "clicks",
  "ctr",
  "conversions",
  "reach",
];

export const META_DAILY_METRIC_COLUMNS = [
  { id: "spend", label: "Spend" },
  { id: "impressions", label: "Impressions" },
  { id: "reach", label: "Reach" },
  { id: "clicks", label: "Clicks" },
  { id: "ctr", label: "CTR" },
  { id: "cpm", label: "CPM" },
  { id: "frequency", label: "Freq." },
  { id: "conversions", label: "Conversions" },
];
