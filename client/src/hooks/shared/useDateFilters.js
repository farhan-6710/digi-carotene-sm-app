import { useMemo, useState } from "react";

import { DEFAULT_DATE_FILTER } from "@/constants/shared/dateFilters";
import { formatDateFiltersLabel, resolveDateFiltersRange } from "@/utils/shared/dateFiltersUtils";

// The period chosen on a page, starting with this month. dateFilterProps go to DateFilters.
// resolvedRange: its first and last day, null for "All"
export function useDateFilters() {
  const [filter, setFilter] = useState(DEFAULT_DATE_FILTER);
  const resolvedRange = useMemo(() => resolveDateFiltersRange(filter), [filter]);

  return {
    filter,
    resolvedRange,
    periodLabel: formatDateFiltersLabel(filter),
    dateFilterProps: { filter, onFilterChange: setFilter },
  };
}
