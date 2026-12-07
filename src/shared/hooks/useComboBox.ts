import { useMemo, useState } from "react";

import type { ComboBoxOption, ComboBoxProps } from "@/shared/types/selectControls";
import { filterComboBoxOptions } from "@/shared/utils/comboBoxUtils";
import { groupOptionRows } from "@/shared/utils/optionRows";

type UseComboBoxArgs = Pick<ComboBoxProps, "value" | "onChange" | "options" | "onOpenChange"> & {
  mode: NonNullable<ComboBoxProps["mode"]>;
};

/** Open state, search text and selection for `ComboBox`. */
export function useComboBox({ value, onChange, options, mode, onOpenChange }: UseComboBoxArgs) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const handleOpenChange = (nextOpen: boolean) => {
    // Only reset the filter when opening from closed. Calling this on every
    // keystroke (while already open) was wiping the typed search text.
    if (nextOpen && !open && mode === "value") {
      setQuery("");
    }
    setOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  const selectedOption = useMemo(
    () => options.find((option) => option.value === value),
    [options, value],
  );

  const filterText = mode === "text" ? value : query;
  const filteredOptions = useMemo(
    () => filterComboBoxOptions(options, filterText, mode),
    [filterText, mode, options],
  );
  const rows = useMemo(() => groupOptionRows(filteredOptions), [filteredOptions]);

  const inputValue =
    mode === "text" ? value : open ? query : (selectedOption?.label ?? query);

  const handleInputChange = (nextValue: string) => {
    if (mode === "text") {
      onChange(nextValue);
    } else {
      setQuery(nextValue);
      onChange("");
    }
    handleOpenChange(true);
  };

  const isSelected = (option: ComboBoxOption) =>
    mode === "text"
      ? option.label.toLowerCase() === value.trim().toLowerCase()
      : option.value === value;

  const pick = (option: ComboBoxOption) => {
    if (mode === "text") {
      onChange(option.label);
    } else {
      onChange(option.value);
      setQuery(option.label);
    }
    handleOpenChange(false);
  };

  return { open, handleOpenChange, inputValue, handleInputChange, rows, isSelected, pick };
}
