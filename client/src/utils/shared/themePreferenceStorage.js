const THEME_STORAGE_KEY = "DC-theme";

function getStoredThemePreference() {
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === "dark" || stored === "light") {
    return stored;
  }
  return null;
}

export function setStoredThemePreference(theme) {
  localStorage.setItem(THEME_STORAGE_KEY, theme);
}

export function isDarkTheme(theme) {
  return theme === "dark";
}

// The theme the user chose, or else the one the page started with
export function resolveInitialThemePreference() {
  const stored = getStoredThemePreference();
  if (stored) return stored;
  return document.body.classList.contains("dark") ? "dark" : "light";
}

// Sets the theme before the first screen shows, so it does not flash
export function applyStoredThemeClassToDocument() {
  const stored = getStoredThemePreference();
  document.body.classList.toggle("dark", stored === "dark");
}
