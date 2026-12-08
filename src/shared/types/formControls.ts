import type { KeyboardEvent } from "react";
import type { DateRange } from "react-day-picker";
import type { DateFiltersTwoPeriodId } from "@/shared/constants/dateFiltersTwo";

export type TagInputProps = {
  id?: string;
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  label?: string;
  placeholder?: string;
};

export type DateRangePickerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  range: DateRange | undefined;
  rangeLabel: string;
  isActive: boolean;
  onRangeChange: (range: DateRange | undefined) => void;
  onApply: () => void;
  onClear: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
  error: string | null;
  /** Borderless pill trigger for use inside the DateFiltersTwo bar. */
  bare?: boolean;
};

export type DateFiltersTwoFilterState =
  | { mode: "all" }
  | { mode: "period"; period: DateFiltersTwoPeriodId }
  | { mode: "range"; from: Date; to: Date };

export type DateFiltersTwoProps = {
  activeQuickPeriod: DateFiltersTwoPeriodId | null;
  isDateRangeActive: boolean;
  periodLabel: string;
  rangeButtonLabel: string;
  pickerRange: DateRange | undefined;
  isPickerOpen: boolean;
  pickerError: string | null;
  onToggleQuickPeriod: (period: DateFiltersTwoPeriodId) => void;
  onClearFilters: () => void;
  onClearDateRange: () => void;
  onApplyDateRange: () => void;
  onPickerRangeChange: (range: DateRange | undefined) => void;
  onPickerOpenChange: (open: boolean) => void;
  onPickerKeyDown: (event: KeyboardEvent) => void;
};

/** Custom-range picker slice of `DateFiltersTwoProps` (see `useDateFiltersTwoPicker`). */
export type DateFiltersTwoPickerProps = Pick<
  DateFiltersTwoProps,
  | "pickerRange"
  | "isPickerOpen"
  | "pickerError"
  | "onApplyDateRange"
  | "onPickerRangeChange"
  | "onPickerOpenChange"
  | "onPickerKeyDown"
>;

export type DatePickerProps = {
  id?: string;
  label?: string;
  /** `yyyy-MM-dd` or empty string when unset. */
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  clearable?: boolean;
  onClear?: () => void;
  className?: string;
};
