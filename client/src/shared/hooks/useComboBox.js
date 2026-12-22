import { useMemo, useState } from "react";

import { filterComboBoxOptions } from "@/shared/utils/comboBoxUtils";
import { groupOptionRows } from "@/shared/utils/optionRows";

/** Open state, search text and selection for `ComboBox`. */
export function useComboBox({ value, onChange, options, mode, onOpenChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const handleOpenChange = (nextOpen) => {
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

  const handleInputChange = (nextValue) => {
    if (mode === "text") {
      onChange(nextValue);
    } else {
      setQuery(nextValue);
      onChange("");
    }
    handleOpenChange(true);
  };

  const isSelected = (option) =>
    mode === "text"
      ? option.label.toLowerCase() === value.trim().toLowerCase()
      : option.value === value;

  const pick = (option) => {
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
