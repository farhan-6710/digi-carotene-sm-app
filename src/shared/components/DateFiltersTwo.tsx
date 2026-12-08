import { useState } from "react";

import { DateRangePicker } from "@/shared/components/DateRangePicker";
import { SegmentedControl } from "@/shared/components/SegmentedControl";
import { DATE_FILTERS_TWO_ALL, DATE_FILTERS_TWO_OPTIONS, type DateFiltersTwoPeriodId } from "@/shared/constants/dateFiltersTwo";
import type { DateFiltersTwoProps } from "@/shared/types/formControls";

/** One pill bar: All · quick periods | custom date range. */
export function DateFiltersTwo({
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
}: DateFiltersTwoProps) {
  const [isOpen, setIsOpen] = useState(false);

  // While a custom range is on, no quick option is highlighted.
  const selected = isDateRangeActive ? "" : (activeQuickPeriod ?? DATE_FILTERS_TWO_ALL);
  const selectOption = (id: string) => {
    setIsOpen(false);
    if (id === DATE_FILTERS_TWO_ALL) onClearFilters();
    else onToggleQuickPeriod(id as DateFiltersTwoPeriodId);
  };

  return (
    <SegmentedControl label="Period" items={DATE_FILTERS_TWO_OPTIONS} value={selected} onChange={selectOption} size="lg">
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
