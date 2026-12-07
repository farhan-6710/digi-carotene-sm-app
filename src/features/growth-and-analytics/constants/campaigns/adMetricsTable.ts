export const AD_DAILY_GRID_CLASS =
  "grid-cols-[0.85fr_repeat(8,minmax(0,0.72fr))]";

export const AD_METRICS_DOUBLE_GRID_CLASS =
  "grid-cols-[0.6fr_0.6fr_repeat(8,minmax(0,0.72fr))]";

export const adMetricColumns = [
  { label: "SPEND", align: "right" as const },
  { label: "IMPRESSIONS", align: "right" as const },
  { label: "REACH", align: "right" as const },
  { label: "CLICKS", align: "right" as const },
  { label: "CTR", align: "right" as const },
  { label: "CPM", align: "right" as const },
  { label: "FREQ.", align: "right" as const },
  { label: "CONVERSIONS", align: "right" as const },
];

export const ADS_TABLE_GRID_CLASS =
  "grid-cols-[1.4fr_0.7fr_repeat(8,minmax(0,0.72fr))]";

export const ADS_BREAKDOWN_GRID_CLASS =
  "grid-cols-[1.4fr_repeat(8,minmax(0,0.72fr))]";
