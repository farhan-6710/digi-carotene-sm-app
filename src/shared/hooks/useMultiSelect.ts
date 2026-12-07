import { useMemo, useState } from "react";

import { MULTI_SELECT_PREVIEW_LIMIT } from "@/shared/constants/formControls";
import type { MultiSelectProps } from "@/shared/types/selectControls";
import { groupOptionRows } from "@/shared/utils/optionRows";

type UseMultiSelectArgs = Pick<MultiSelectProps, "value" | "onChange" | "options" | "onOpenChange"> & {
  excludeValues: string[];
  fallbackSelectedLabel: string;
};

/** Open state, select-all and the trigger summary for `MultiSelect`. */
export function useMultiSelect({ value, onChange, options, onOpenChange, excludeValues, fallbackSelectedLabel }: UseMultiSelectArgs) {
  const [open, setOpen] = useState(false);
  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  const availableOptions = useMemo(
    () => options.filter((option) => !excludeValues.includes(option.value)),
    [excludeValues, options],
  );
  const rows = useMemo(() => groupOptionRows(availableOptions), [availableOptions]);
  const availableValues = useMemo(() => availableOptions.map((option) => option.value), [availableOptions]);

  const selectedCount = availableValues.filter((optionValue) => value.includes(optionValue)).length;
  const allSelected = availableValues.length > 0 && selectedCount === availableValues.length;
  const someSelected = selectedCount > 0 && !allSelected;

  const toggle = (optionValue: string) =>
    onChange(value.includes(optionValue) ? value.filter((entry) => entry !== optionValue) : [...value, optionValue]);
  const toggleAll = () => onChange(allSelected ? [] : availableValues);

  const selectedLabels = useMemo(() => {
    const labelByValue = new Map(options.map((option) => [option.value, option.label]));
    return value.map((selectedValue) => labelByValue.get(selectedValue) ?? fallbackSelectedLabel);
  }, [fallbackSelectedLabel, options, value]);
  const selectedSummary = selectedLabels.join(", ");
  const selectedPreview =
    selectedLabels.length > MULTI_SELECT_PREVIEW_LIMIT
      ? `${selectedLabels.slice(0, MULTI_SELECT_PREVIEW_LIMIT).join(", ")}…`
      : selectedSummary;

  return {
    open, handleOpenChange, availableOptions, rows, selectedCount, allSelected, someSelected,
    toggle, toggleAll, selectedSummary, selectedPreview,
  };
}
