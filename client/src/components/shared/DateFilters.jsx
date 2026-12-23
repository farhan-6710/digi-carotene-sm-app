import { useState } from "react";

import { DateRangePicker } from "@/components/shared/DateRangePicker";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { DATE_FILTERS_ALL, DATE_FILTERS_OPTIONS } from "@/constants/shared/dateFilters";
import { formatDateFiltersLabel, formatDateFiltersRangeButtonLabel } from "@/utils/shared/dateFiltersUtils";

// One bar to choose the period: All, the quick periods, or own dates from a calendar. See useDateFilters
export function DateFilters({ filter, onFilterChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [pickedRange, setPickedRange] = useState(undefined);
  const isDateRangeActive = filter.mode === "range";

  // While own dates are on, no quick period is highlighted
  const selected = { all: DATE_FILTERS_ALL, period: filter.period, range: "" }[filter.mode];

  // A second click on the chosen period shows everything again
  const selectOption = (id) => {
    setIsOpen(false);
    onFilterChange(id === DATE_FILTERS_ALL || id === selected ? { mode: "all" } : { mode: "period", period: id });
  };

  // Always open with the days that are on now
  const changeOpen = (open) => {
    if (open) setPickedRange(isDateRangeActive ? { from: filter.from, to: filter.to } : undefined);
    setIsOpen(open);
  };

  // Without a last day, the period is one day
  const applyRange = () => {
    if (!pickedRange?.from) return;
    setIsOpen(false);
    onFilterChange({ mode: "range", from: pickedRange.from, to: pickedRange.to ?? pickedRange.from });
  };

  const applyOnEnter = (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    applyRange();
  };

  return (
    <SegmentedControl label="Period" items={DATE_FILTERS_OPTIONS} value={selected} onChange={selectOption} size="lg">
      <DateRangePicker
        open={isOpen}
        onOpenChange={changeOpen}
        range={pickedRange}
        rangeLabel={formatDateFiltersRangeButtonLabel(filter)}
        isActive={isDateRangeActive}
        onRangeChange={setPickedRange}
        onApply={applyRange}
        onClear={() => selectOption(DATE_FILTERS_ALL)}
        onKeyDown={applyOnEnter}
        bare
      />

      <span className="sr-only">Active period: {formatDateFiltersLabel(filter)}</span>
    </SegmentedControl>
  );
}
