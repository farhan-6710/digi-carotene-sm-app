import { useMemo } from "react";

import { usePeriod } from "@/hooks/shared/usePeriod";
import { toIsoDay } from "@/utils/shared/isoDay";

// The chosen period with `range` as two days in text, { from, to }, or {} for "All"
export function useResultsPeriod() {
  const { range: days, periodProps, periodLabel } = usePeriod();
  const range = useMemo(
    () => (days ? { from: toIsoDay(days.from), to: toIsoDay(days.to) } : {}),
    [days],
  );

  return { range, periodProps, periodLabel };
}
