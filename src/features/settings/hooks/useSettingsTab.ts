import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";

import {
  DEFAULT_SETTINGS_TAB,
  SETTINGS_TABS,
  SETTINGS_TAB_PARAM,
} from "@/features/settings/constants/settingsTabs";
import type { SettingsTabId } from "@/features/settings/types/types";
import { usePermissions } from "@/shared/hooks/usePermissions";

/** Active Settings tab, synced to `?tab=`. Tabs the role can't see fall back to General. */
export function useSettingsTab() {
  const { canCrm } = usePermissions();
  const [searchParams, setSearchParams] = useSearchParams();
  const showCrm = canCrm("viewCrmSettings");
  const showAudit = canCrm("viewAuditLog");

  const tabs = useMemo(
    () =>
      SETTINGS_TABS.filter(
        (tab) => (tab.id !== "crm" || showCrm) && (tab.id !== "audit" || showAudit),
      ),
    [showAudit, showCrm],
  );

  const requested = searchParams.get(SETTINGS_TAB_PARAM);
  const activeTab: SettingsTabId =
    tabs.find((tab) => tab.id === requested)?.id ?? DEFAULT_SETTINGS_TAB;

  const setActiveTab = useCallback(
    (tab: SettingsTabId) => {
      setSearchParams({ [SETTINGS_TAB_PARAM]: tab }, { replace: true });
    },
    [setSearchParams],
  );

  return { tabs, activeTab, setActiveTab };
}
