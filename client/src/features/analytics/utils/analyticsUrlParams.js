import { ANALYTICS_TAB_PARAM } from "@/features/analytics/constants/analyticsTabs";

/** URL value → a known tab (first tab otherwise). */
export function parseAnalyticsTab(value, tabs) {
  return tabs.find((tab) => tab.id === value)?.id ?? tabs[0].id;
}

export function serializeAnalyticsTab(tab) {
  return tab;
}

export { ANALYTICS_TAB_PARAM };
