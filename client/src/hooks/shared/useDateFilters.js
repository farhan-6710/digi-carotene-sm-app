import { useCallback, useMemo, useState } from "react";

import { DEFAULT_DATE_FILTER } from "@/constants/shared/dateFilters";
import { useDateFiltersPicker } from "@/hooks/shared/useDateFiltersPicker";
import {
  formatDateFiltersLabel,
  formatDateFiltersRangeButtonLabel,
  resolveDateFiltersRange,
} from "@/utils/shared/dateFiltersUtils";

export function useDateFilters() {
  const [filter, setFilter] = useState(
    DEFAULT_DATE_FILTER,
  );
  const { pickerProps, resetPicker } = useDateFiltersPicker(filter, setFilter);

  const resolvedRange = useMemo(
    () => resolveDateFiltersRange(filter),
    [filter],
  );

  const periodLabel = useMemo(
    () => formatDateFiltersLabel(filter),
    [filter],
  );

  const rangeButtonLabel = useMemo(
    () => formatDateFiltersRangeButtonLabel(filter),
    [filter],
  );

  /** Used for both "Clear filters" and "Clear date range". */
  const clearFilters = useCallback(() => {
    resetPicker();
    setFilter({ mode: "all" });
  }, [resetPicker]);

  const toggleQuickPeriod = useCallback(
    (period) => {
      resetPicker();
      const isActive = filter.mode === "period" && filter.period === period;
      setFilter(isActive ? { mode: "all" } : { mode: "period", period });
    },
    [filter, resetPicker],
  );

  const activeQuickPeriod =
    filter.mode === "period" ? filter.period : null;
  const isDateRangeActive = filter.mode === "range";

  const dateFilterProps = useMemo(
    () => ({
      ...pickerProps,
      activeQuickPeriod,
      isDateRangeActive,
      periodLabel,
      rangeButtonLabel,
      onToggleQuickPeriod: toggleQuickPeriod,
      onClearFilters: clearFilters,
      onClearDateRange: clearFilters,
    }),
    [
      activeQuickPeriod,
      clearFilters,
      isDateRangeActive,
      periodLabel,
      pickerProps,
      rangeButtonLabel,
      toggleQuickPeriod,
    ],
  );

  return {
    filter,
    resolvedRange,
    periodLabel,
    dateFilterProps,
  };
}
