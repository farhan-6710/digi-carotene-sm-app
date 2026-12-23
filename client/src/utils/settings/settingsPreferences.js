import { SETTINGS_PREFS_STORAGE_KEY } from "@/constants/settings/preferencesStorage";
import { settingsSections } from "@/constants/settings/settings";

// The switches the user changed, from this browser
function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_PREFS_STORAGE_KEY)) ?? {};
  } catch {
    return {}; // Damaged, or the browser blocks storage: then the default of each switch applies
  }
}

// Every switch of the General tab by its id, on or off. The theme is not one of them: ThemeProvider keeps it
export function readSettings() {
  const saved = readSaved();
  const toggles = settingsSections.flatMap((section) => section.toggles).filter(({ id }) => id !== "dark-theme");
  return Object.fromEntries(
    toggles.map(({ id, defaultEnabled }) => [id, typeof saved[id] === "boolean" ? saved[id] : defaultEnabled]),
  );
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_PREFS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // The browser blocks storage: the switch works until the page is closed
  }
}

// Whether the sidebar starts collapsed
export function startsWithCompactSidebar() {
  return readSaved()["compact-sidebar"] === true;
}
