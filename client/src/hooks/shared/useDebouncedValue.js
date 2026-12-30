import { useEffect, useState } from "react";

import { SEARCH_DEBOUNCE_MS } from "@/constants/search/search";

// What was typed, a short pause after the typing stopped. So a search does not ask the server for every letter
export function useDebouncedValue(value) {
  const [settledValue, setSettledValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettledValue(value), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value]);

  return settledValue;
}
