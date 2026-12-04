import { useCallback, useMemo, useState } from "react";

import { SETTINGS_PREFS_STORAGE_KEY } from "@/features/settings/constants/preferencesStorage";
import { settingsSections } from "@/features/settings/constants/settings";
import type { SettingsToggleId } from "@/features/settings/types/types";
import { useTheme } from "@/shared/providers/ThemeProvider";

function buildInitialToggleState(): Record<SettingsToggleId, boolean> {
  const initialState: Record<SettingsToggleId, boolean> = {
    "appointment-reminders": false,
    "no-show-alerts": false,
    "daily-schedule-digest": false,
    "patient-outcome-reports": false,
    "dark-theme": false,
    "compact-sidebar": false,
    "auto-save-notes": false,
    "anonymized-analytics": false,
  };

  for (const section of settingsSections) {
    for (const toggle of section.toggles) {
      initialState[toggle.id] = toggle.defaultEnabled;
    }
  }

  try {
    const raw = window.localStorage.getItem(SETTINGS_PREFS_STORAGE_KEY);
    if (!raw) return initialState;
    const saved = JSON.parse(raw) as Partial<Record<SettingsToggleId, boolean>>;
    for (const id of Object.keys(initialState) as SettingsToggleId[]) {
      if (id === "dark-theme") continue;
      if (typeof saved[id] === "boolean") initialState[id] = saved[id];
    }
  } catch {
    // Ignore bad localStorage — defaults still apply.
  }

  return initialState;
}

function persistToggles(state: Record<SettingsToggleId, boolean>) {
  const payload = Object.fromEntries(
    Object.entries(state).filter(([id]) => id !== "dark-theme"),
  );
  try {
    window.localStorage.setItem(SETTINGS_PREFS_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Quota / private mode — preference still applies for this session.
  }
}

export function useSettingsPreferences() {
  const { isDarkMode, setDarkMode } = useTheme();
  const [toggleState, setToggleState] = useState(buildInitialToggleState);

  const isToggleEnabled = useCallback(
    (id: SettingsToggleId) => {
      if (id === "dark-theme") return isDarkMode;
      return toggleState[id];
    },
    [isDarkMode, toggleState],
  );

  const setToggleEnabled = useCallback(
    (id: SettingsToggleId, enabled: boolean) => {
      if (id === "dark-theme") {
        setDarkMode(enabled);
        return;
      }

      setToggleState((current) => {
        const next = { ...current, [id]: enabled };
        persistToggles(next);
        return next;
      });
    },
    [setDarkMode],
  );

  return useMemo(
    () => ({
      sections: settingsSections,
      isToggleEnabled,
      setToggleEnabled,
    }),
    [isToggleEnabled, setToggleEnabled],
  );
}

/** Read compact-sidebar preference for shell initial state. */
export function readCompactSidebarPreference(): boolean {
  try {
    const raw = window.localStorage.getItem(SETTINGS_PREFS_STORAGE_KEY);
    if (!raw) return false;
    const saved = JSON.parse(raw) as Partial<Record<SettingsToggleId, boolean>>;
    return saved["compact-sidebar"] === true;
  } catch {
    return false;
  }
}
