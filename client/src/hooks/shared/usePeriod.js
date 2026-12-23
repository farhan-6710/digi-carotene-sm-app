import { useMemo, useState } from "react";

import { DEFAULT_PERIOD } from "@/constants/shared/periods";
import { formatPeriod, getPeriodRange } from "@/utils/shared/periodUtils";

// The period chosen on a page, starting with this month or `start`. periodProps go to PeriodPicker.
// range: its first and last day, null for "All"
export function usePeriod(start = DEFAULT_PERIOD) {
  const [period, setPeriod] = useState(start);
  const range = useMemo(() => getPeriodRange(period), [period]);

  return { period, range, periodLabel: formatPeriod(period), periodProps: { value: period, onChange: setPeriod } };
}
