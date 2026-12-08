import {
  ANALYTICS_TAB_PARAM,
  type AnalyticsTab,
  type AnalyticsTabId,
} from "@/features/analytics/constants/analyticsTabs";

/** URL value → a known tab (first tab otherwise). */
export function parseAnalyticsTab(
  value: string | null,
  tabs: readonly AnalyticsTab[],
): AnalyticsTabId {
  return tabs.find((tab) => tab.id === value)?.id ?? tabs[0].id;
}

export function serializeAnalyticsTab(tab: AnalyticsTabId): string {
  return tab;
}

export { ANALYTICS_TAB_PARAM };
