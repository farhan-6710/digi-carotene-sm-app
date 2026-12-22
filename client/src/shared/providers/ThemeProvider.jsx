import { useCallback, useEffect, useMemo, useState } from "react";

import { ThemeContext } from "@/shared/providers/themeContext";
import {
  applyStoredThemeClassToDocument,
  isDarkTheme,
  resolveInitialThemePreference,
  setStoredThemePreference,
} from "@/shared/utils/themePreferenceStorage";

// Run before the first paint so stored dark mode does not flash light theme.
applyStoredThemeClassToDocument();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(resolveInitialThemePreference);
  const isDarkMode = isDarkTheme(theme);

  useEffect(() => {
    document.body.classList.toggle("dark", isDarkMode);
    setStoredThemePreference(theme);
  }, [isDarkMode, theme]);

  const setDarkMode = useCallback((enabled) => {
    setTheme(enabled ? "dark" : "light");
  }, []);

  const value = useMemo(
    () => ({ isDarkMode, setDarkMode }),
    [isDarkMode, setDarkMode],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
