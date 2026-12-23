export const CAMPAIGN_TABLE_GRID_CLASS =
  "grid-cols-[1.4fr_0.9fr_0.6fr_0.7fr_0.8fr_0.7fr_0.7fr]";

export const AD_DAILY_GRID_CLASS =
  "grid-cols-[0.85fr_repeat(8,minmax(0,0.72fr))]";

export const AD_METRICS_DOUBLE_GRID_CLASS =
  "grid-cols-[0.6fr_0.6fr_repeat(8,minmax(0,0.72fr))]";

export const adMetricColumns = [
  { label: "Spend", align: "right" },
  { label: "Impressions", align: "right" },
  { label: "Reach", align: "right" },
  { label: "Clicks", align: "right" },
  { label: "CTR", align: "right" },
  { label: "CPM", align: "right" },
  { label: "Freq.", align: "right" },
  { label: "Conversions", align: "right" },
];

export const ADS_TABLE_GRID_CLASS =
  "grid-cols-[1.4fr_0.7fr_repeat(8,minmax(0,0.72fr))]";

export const ADS_BREAKDOWN_GRID_CLASS =
  "grid-cols-[1.4fr_repeat(8,minmax(0,0.72fr))]";

// Placement is exclusive: picking it clears age/gender, and vice versa.
export const campaignDemographicBreakdownOptions = [
  { value: "age", label: "Age" },
  { value: "gender", label: "Gender" },
  { value: "placement", label: "Placement", exclusive: true },
];
