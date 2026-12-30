// Where this browser keeps the chosen columns and their order. The ad groups and ads of Google have fewer than Meta
export const META_COLUMNS_STORAGE_KEY = "dc.growth.daily-metrics.columns.meta";
export const GOOGLE_COLUMNS_STORAGE_KEY = "dc.growth.daily-metrics.columns.google";
export const GOOGLE_AD_COLUMNS_STORAGE_KEY = "dc.growth.daily-metrics.columns.google-ads";

// The columns before the user chooses: what was spent and what it brought
export const DEFAULT_COLUMN_IDS = ["spend", "conversions", "cost_per_conversion", "clicks", "ctr"];

// Every number of an ad set, an ad or a day. `title` explains it when the pointer is on the column name
export const AD_COLUMNS = [
  { id: "spend", label: "Spend" },
  { id: "conversions", label: "Conversions", title: "Leads, sales or other results" },
  { id: "cost_per_conversion", label: "Cost per conversion", title: "Spend divided by conversions" },
  { id: "clicks", label: "Clicks" },
  { id: "ctr", label: "CTR", title: "Click rate: clicks for every 100 impressions" },
  { id: "impressions", label: "Impressions", title: "How often it was shown" },
  { id: "reach", label: "Reach", title: "How many people saw it" },
  { id: "cpm", label: "CPM", title: "Cost of 1,000 impressions" },
  { id: "frequency", label: "Frequency", title: "How often one person saw it" },
];

// Google does not send these
export const META_ONLY_COLUMN_IDS = ["reach", "frequency"];
