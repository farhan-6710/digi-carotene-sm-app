// Where this browser keeps the chosen columns and their order
export const META_DAILY_METRICS_COLUMNS_STORAGE_KEY =
  "dc.growth.daily-metrics.columns.meta";
export const GOOGLE_DAILY_METRICS_COLUMNS_STORAGE_KEY =
  "dc.growth.daily-metrics.columns.google";

// The columns of the daily table before the user chooses: Google
export const GOOGLE_DAILY_METRICS_DEFAULT_COLUMN_IDS = [
  "spend",
  "impressions",
  "clicks",
  "ctr",
  "conversions",
  "avg_cpc",
];

// The columns of the daily table before the user chooses: Meta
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
