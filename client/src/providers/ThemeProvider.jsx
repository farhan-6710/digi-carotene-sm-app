import { useEffect, useState } from "react";

import { ThemeContext } from "@/providers/themeContext";
import {
  applyStoredThemeClassToDocument,
  isDarkTheme,
  resolveInitialThemePreference,
  setStoredThemePreference,
} from "@/utils/shared/themePreferenceStorage";

// Run before the first paint so stored dark mode does not flash light theme.
applyStoredThemeClassToDocument();

// Keeps light or dark for the whole app and in this browser. Read it with useTheme
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(resolveInitialThemePreference);
  const isDarkMode = isDarkTheme(theme);

  useEffect(() => {
    document.body.classList.toggle("dark", isDarkMode);
    setStoredThemePreference(theme);
  }, [isDarkMode, theme]);

  const setDarkMode = (enabled) => setTheme(enabled ? "dark" : "light");

  return <ThemeContext.Provider value={{ isDarkMode, setDarkMode }}>{children}</ThemeContext.Provider>;
}
