import { BRAND } from "@/constants/shared/brand";

// The same as “Last 3 Months” on Social media and Ads (~93 days)
export const CUSTOM_REPORT_MAX_DAYS = 93;

// Cap accounts per PDF
export const CUSTOM_REPORT_MAX_ACCOUNTS = 5;

// PDF file name prefix, e.g. "digi-carotene-growth-report"
export const REPORT_FILE_PREFIX = `${BRAND.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-growth-report`;

// Top posts listed per organic account section
export const CUSTOM_REPORT_TOP_POSTS = 5;

// The same periods as on Social media and Ads
export const CUSTOM_REPORT_PERIOD_OPTIONS = [
  { id: "this_month", label: "This month" },
  { id: "last_month", label: "Last month" },
  { id: "last_3_months", label: "Last 3 months" },
  { id: "custom", label: "Custom range" },
];

// Organic / Ads switch in step 1 of the custom report
export const CUSTOM_REPORT_KIND_OPTIONS = [
  { id: "organic", label: "Organic" },
  { id: "ad", label: "Ads" },
];
