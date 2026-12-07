import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  ThemeContext,
  type ThemeContextValue,
} from "@/shared/providers/themeContext";
import {
  applyStoredThemeClassToDocument,
  isDarkTheme,
  resolveInitialThemePreference,
  setStoredThemePreference,
  type ThemePreference,
} from "@/shared/utils/themePreferenceStorage";

// Run before the first paint so stored dark mode does not flash light theme.
applyStoredThemeClassToDocument();

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemePreference>(resolveInitialThemePreference);
  const isDarkMode = isDarkTheme(theme);

  useEffect(() => {
    document.body.classList.toggle("dark", isDarkMode);
    setStoredThemePreference(theme);
  }, [isDarkMode, theme]);

  const setDarkMode = useCallback((enabled: boolean) => {
    setTheme(enabled ? "dark" : "light");
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ isDarkMode, setDarkMode }),
    [isDarkMode, setDarkMode],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
