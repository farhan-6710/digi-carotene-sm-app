import { useEffect, useState } from "react";

import { ThemeContext } from "@/providers/themeContext";
import {
  showSavedTheme,
  isDarkTheme,
  getFirstTheme,
  saveTheme,
} from "@/utils/shared/savedTheme";

// Run before the first paint so stored dark mode does not flash light theme.
showSavedTheme();

// Keeps light or dark for the whole app and in this browser. Read it with useTheme
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getFirstTheme);
  const isDarkMode = isDarkTheme(theme);

  useEffect(() => {
    document.body.classList.toggle("dark", isDarkMode);
    saveTheme(theme);
  }, [isDarkMode, theme]);

  const setDarkMode = (enabled) => setTheme(enabled ? "dark" : "light");

  return <ThemeContext.Provider value={{ isDarkMode, setDarkMode }}>{children}</ThemeContext.Provider>;
}
