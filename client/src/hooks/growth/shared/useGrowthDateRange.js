import { useMemo } from "react";

import { useDateFilters } from "@/hooks/shared/useDateFilters";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// Bridges DateFilters into a `{ from, to }` range growth queries can use.
export function useGrowthDateRange() {
  const { resolvedRange, dateFilterProps, periodLabel } = useDateFilters();

  const fromKey = resolvedRange ? serializeUrlDate(resolvedRange.from) : "";
  const toKey = resolvedRange ? serializeUrlDate(resolvedRange.to) : "";

  const range = useMemo(
    () => (fromKey && toKey ? { from: fromKey, to: toKey } : {}),
    [fromKey, toKey],
  );

  return { range, dateFilterProps, periodLabel };
}
