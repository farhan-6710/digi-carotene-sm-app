import { useCallback, useMemo, useState } from "react";

import {
  DEFAULT_DATE_FILTERS_TWO_FILTER,
  type DateFiltersTwoPeriodId,
} from "@/shared/constants/dateFiltersTwo";
import { useDateFiltersTwoPicker } from "@/shared/hooks/useDateFiltersTwoPicker";
import type { DateFiltersTwoFilterState, DateFiltersTwoProps } from "@/shared/types/formControls";
import {
  formatDateFiltersTwoLabel,
  formatDateFiltersTwoRangeButtonLabel,
  resolveDateFiltersTwoRange,
} from "@/shared/utils/dateFiltersTwoUtils";

export function useDateFiltersTwo() {
  const [filter, setFilter] = useState<DateFiltersTwoFilterState>(
    DEFAULT_DATE_FILTERS_TWO_FILTER,
  );
  const { pickerProps, resetPicker } = useDateFiltersTwoPicker(filter, setFilter);

  const resolvedRange = useMemo(
    () => resolveDateFiltersTwoRange(filter),
    [filter],
  );

  const periodLabel = useMemo(
    () => formatDateFiltersTwoLabel(filter),
    [filter],
  );

  const rangeButtonLabel = useMemo(
    () => formatDateFiltersTwoRangeButtonLabel(filter),
    [filter],
  );

  /** Used for both "Clear filters" and "Clear date range". */
  const clearFilters = useCallback(() => {
    resetPicker();
    setFilter({ mode: "all" });
  }, [resetPicker]);

  const toggleQuickPeriod = useCallback(
    (period: DateFiltersTwoPeriodId) => {
      resetPicker();
      const isActive = filter.mode === "period" && filter.period === period;
      setFilter(isActive ? { mode: "all" } : { mode: "period", period });
    },
    [filter, resetPicker],
  );

  const activeQuickPeriod =
    filter.mode === "period" ? filter.period : null;
  const isDateRangeActive = filter.mode === "range";

  const dateFilterProps = useMemo<DateFiltersTwoProps>(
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
