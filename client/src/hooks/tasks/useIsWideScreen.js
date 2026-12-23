import { useSyncExternalStore } from "react";

// The same width as `lg:` in the styles
const wideScreen = window.matchMedia("(min-width: 64rem)");

function listen(onChange) {
  wideScreen.addEventListener("change", onChange);
  return () => wideScreen.removeEventListener("change", onChange);
}

// True when the screen is wide enough for a task and its comments next to each other
export function useIsWideScreen() {
  return useSyncExternalStore(listen, () => wideScreen.matches);
}
