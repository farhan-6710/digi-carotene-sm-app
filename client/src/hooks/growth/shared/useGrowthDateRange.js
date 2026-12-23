import { useMemo } from "react";

import { usePeriod } from "@/hooks/shared/usePeriod";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// The chosen period with `range` as two days in text, { from, to }, or {} for "All"
export function useGrowthDateRange() {
  const { range: days, periodProps, periodLabel } = usePeriod();
  const range = useMemo(
    () => (days ? { from: serializeUrlDate(days.from), to: serializeUrlDate(days.to) } : {}),
    [days],
  );

  return { range, periodProps, periodLabel };
}
