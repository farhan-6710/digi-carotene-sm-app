import { useCallback, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router";

import { ANALYTICS_TABS, type AnalyticsTabId } from "@/features/analytics/constants/analyticsTabs";
import {
  ANALYTICS_TAB_PARAM,
  parseAnalyticsTab,
  serializeAnalyticsTab,
} from "@/features/analytics/utils/analyticsUrlParams";

/** Active tab synced to `?tab=`. */
export function useAnalyticsTab() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get(ANALYTICS_TAB_PARAM);
  const activeTab = useMemo(() => parseAnalyticsTab(rawTab, ANALYTICS_TABS), [rawTab]);

  const setActiveTab = useCallback(
    (tab: AnalyticsTabId) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.set(ANALYTICS_TAB_PARAM, serializeAnalyticsTab(tab));
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  useEffect(() => {
    if (rawTab !== activeTab) {
      setActiveTab(activeTab);
    }
  }, [rawTab, activeTab, setActiveTab]);

  return { tabs: ANALYTICS_TABS, activeTab, setActiveTab };
}
