import type { SettingsTabId } from "@/features/settings/types/types";

export const SETTINGS_TAB_PARAM = "tab";

export const SETTINGS_TABS: { id: SettingsTabId; label: string }[] = [
  { id: "general", label: "General" },
  { id: "crm", label: "CRM" },
  { id: "audit", label: "Audit log" },
];

export const DEFAULT_SETTINGS_TAB: SettingsTabId = "general";
