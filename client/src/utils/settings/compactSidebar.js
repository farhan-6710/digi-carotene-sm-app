// The switches of Settings, General in this browser. Light or dark is not one of them: ThemeProvider keeps it
const STORAGE_KEY = "digi-carotene.settings.toggles.v1";

// Whether the sidebar starts collapsed
export function startsWithCompactSidebar() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY))?.["compact-sidebar"] === true;
  } catch {
    return false; // Damaged, or the browser blocks storage
  }
}

export function saveCompactSidebar(isOn) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ "compact-sidebar": isOn }));
  } catch {
    // The browser blocks storage: the switch works until the page is closed
  }
}
