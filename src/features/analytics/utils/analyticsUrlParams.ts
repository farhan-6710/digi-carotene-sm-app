import {
  ANALYTICS_TABS,
  ANALYTICS_TAB_PARAM,
  SALES_ANALYTICS_TAB,
  type AnalyticsTab,
  type AnalyticsTabId,
} from "@/features/analytics/constants/analyticsTabs";

/** Sales roles: Sales only. CRM access (admin): every tab. Others: every tab except Sales. */
export function visibleAnalyticsTabs(options: {
  salesRole: boolean;
  canReadCrm: boolean;
}): AnalyticsTab[] {
  if (options.salesRole) {
    return ANALYTICS_TABS.filter((tab) => tab.id === SALES_ANALYTICS_TAB);
  }
  return ANALYTICS_TABS.filter((tab) => options.canReadCrm || tab.id !== SALES_ANALYTICS_TAB);
}

/** URL value → a tab the user may see (first visible tab otherwise). */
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
