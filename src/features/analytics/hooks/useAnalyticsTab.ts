import { useCallback, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router";

import type { AnalyticsTabId } from "@/features/analytics/constants/analyticsTabs";
import {
  ANALYTICS_TAB_PARAM,
  parseAnalyticsTab,
  serializeAnalyticsTab,
  visibleAnalyticsTabs,
} from "@/features/analytics/utils/analyticsUrlParams";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { isSalesRole } from "@/shared/utils/salesRoleAccess";

/** Active tab synced to `?tab=`, limited to the tabs this role may see. */
export function useAnalyticsTab() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { role, can } = usePermissions();
  const salesRole = isSalesRole(role);
  const canReadCrm = can("crm.read");

  const tabs = useMemo(
    () => visibleAnalyticsTabs({ salesRole, canReadCrm }),
    [salesRole, canReadCrm],
  );

  const rawTab = searchParams.get(ANALYTICS_TAB_PARAM);
  const activeTab = useMemo(() => parseAnalyticsTab(rawTab, tabs), [rawTab, tabs]);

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

  return { tabs, activeTab, setActiveTab };
}
