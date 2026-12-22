import { useState } from "react";

import { DateRangePicker } from "@/components/shared/DateRangePicker";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { DATE_FILTERS_ALL, DATE_FILTERS_OPTIONS } from "@/constants/shared/dateFilters";

/** One pill bar: All · quick periods | custom date range. */
export function DateFilters({
  activeQuickPeriod,
  isDateRangeActive,
  periodLabel,
  rangeButtonLabel,
  pickerRange,
  pickerError,
  onToggleQuickPeriod,
  onClearFilters,
  onClearDateRange,
  onApplyDateRange,
  onPickerRangeChange,
  onPickerOpenChange,
  onPickerKeyDown,
}) {
  const [isOpen, setIsOpen] = useState(false);

  // While a custom range is on, no quick option is highlighted.
  const selected = isDateRangeActive ? "" : (activeQuickPeriod ?? DATE_FILTERS_ALL);
  const selectOption = (id) => {
    setIsOpen(false);
    if (id === DATE_FILTERS_ALL) onClearFilters();
    else onToggleQuickPeriod(id);
  };

  return (
    <SegmentedControl label="Period" items={DATE_FILTERS_OPTIONS} value={selected} onChange={selectOption} size="lg">
      <DateRangePicker
        open={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);
          if (open) {
            onPickerOpenChange(true);
          }
        }}
        range={pickerRange}
        rangeLabel={rangeButtonLabel}
        isActive={isDateRangeActive}
        onRangeChange={onPickerRangeChange}
        onApply={() => {
          setIsOpen(false);
          onApplyDateRange();
        }}
        onClear={() => {
          setIsOpen(false);
          onClearDateRange();
        }}
        onKeyDown={onPickerKeyDown}
        error={pickerError}
        bare
      />

      <span className="sr-only">Active period: {periodLabel}</span>
    </SegmentedControl>
  );
}
