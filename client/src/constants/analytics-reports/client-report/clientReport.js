import { PERIOD_PRESETS } from "@/constants/shared/periods";

// The longest period, long enough for "Last 3 months"
export const REPORT_MAX_DAYS = 93;

// Refetch loads this many days, with the day of the refetch
export const STORED_DAYS = 90;

// How many posts the table of an Instagram account shows
export const REPORT_TOP_POSTS = 5;

// A report needs a first and a last day, so there is no "All"
export const REPORT_PRESETS = PERIOD_PRESETS.filter((preset) => preset.value.mode !== "all");

export const REPORT_START_PERIOD = { mode: "period", period: "last_month" };

// In the order of the report
export const REPORT_PLATFORMS = ["instagram", "facebook", "meta_ads", "google_ads"];

export const REPORT_PLATFORM_LABEL = {
  instagram: "Instagram",
  facebook: "Facebook",
  meta_ads: "Meta ads",
  google_ads: "Google ads",
};
