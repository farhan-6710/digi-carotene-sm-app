import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";

import { useTheme } from "@/providers/themeContext";
import { cn } from "@/lib/utils";
import { ButtonTooltip } from "@/components/shared/ButtonTooltip";
import { Button } from "@/components/ui/button";
import { REDUCED_MOTION_QUERY } from "@/constants/shared/reducedMotion";

function isInside(rect, x, y) {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

// The sun or moon button that switches between light and dark
export function ThemeModeToggle({ variant = "ghost", className }) {
  const { isDarkMode, setDarkMode } = useTheme();
  const buttonRef = useRef(null);
  const transitionRef = useRef(null);
  const [animating, setAnimating] = useState(false);
  const Icon = isDarkMode ? Sun : Moon;

  // Applies the class now as well as through ThemeProvider, so the view transition captures the new theme.
  const applyTheme = (dark) => {
    document.body.classList.toggle("dark", dark);
    setDarkMode(dark);
  };

  // The new theme grows as a circle from the button's centre (see `theme-reveal` in theme-transition.css).
  const switchTheme = (dark) => {
    const button = buttonRef.current;
    if (
      !button ||
      !document.startViewTransition ||
      window.matchMedia(REDUCED_MOTION_QUERY).matches
    ) {
      applyTheme(dark);
      return;
    }
    const { left, top, width, height } = button.getBoundingClientRect();
    const root = document.documentElement;
    root.style.setProperty("--theme-x", `${left + width / 2}px`);
    root.style.setProperty("--theme-y", `${top + height / 2}px`);
    // A click mid-animation finishes the running switch at once and starts the next one.
    transitionRef.current?.skipTransition();
    const transition = document.startViewTransition(() =>
      flushSync(() => applyTheme(dark)),
    );
    transitionRef.current = transition;
    setAnimating(true);
    void transition.finished.finally(() => {
      if (transitionRef.current !== transition) {
        return;
      }
      transitionRef.current = null;
      setAnimating(false);
    });
  };

  // While a view transition runs, the browser sends every click to <html>, not to the page. Catch
  // clicks that land on the toggle's spot so it stays usable for the next switch.
  useEffect(() => {
    if (!animating) {
      return;
    }
    const onPointerDown = (event) => {
      const button = buttonRef.current;
      if (
        !button ||
        !isInside(button.getBoundingClientRect(), event.clientX, event.clientY)
      ) {
        return;
      }
      event.preventDefault();
      switchTheme(!document.body.classList.contains("dark"));
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  });

  return (
    <ButtonTooltip label={isDarkMode ? "Light mode" : "Dark mode"}>
      <Button
        ref={buttonRef}
        type="button"
        variant={variant}
        size="icon"
        className={cn(className)}
        aria-label={
          isDarkMode ? "Switch to light theme" : "Switch to dark theme"
        }
        onClick={() => switchTheme(!isDarkMode)}
      >
        <Icon aria-hidden="true" />
      </Button>
    </ButtonTooltip>
  );
}
