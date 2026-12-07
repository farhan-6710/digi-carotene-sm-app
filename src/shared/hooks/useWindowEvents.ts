import { useEffect } from "react";

/** Calls `onEvent` whenever any of the named window events fires (app-wide "data updated" signals). */
export function useWindowEvents(eventNames: readonly string[], onEvent: () => void) {
  const key = eventNames.join("|");
  useEffect(() => {
    const names = key.split("|");
    for (const name of names) window.addEventListener(name, onEvent);
    return () => {
      for (const name of names) window.removeEventListener(name, onEvent);
    };
  }, [key, onEvent]);
}
