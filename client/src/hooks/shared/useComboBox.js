import { useMemo, useState } from "react";

import { filterComboBoxOptions } from "@/utils/shared/comboBoxOptions";
import { groupOptionRows } from "@/utils/shared/optionRows";

// Open state, search text and selection for `ComboBox`.
export function useComboBox({ value, onChange, options, mode, onOpenChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hasTyped, setHasTyped] = useState(false);

  const changeOpen = (nextOpen) => {
    setOpen(nextOpen);
    setHasTyped(false);
    onOpenChange?.(nextOpen);
  };

  // Typing only searches: the value stays until another option is picked. Emptying the field clears it
  const handleOpenChange = (nextOpen) => {
    if (nextOpen === open) return;
    if (!nextOpen && mode === "value") {
      if (hasTyped && query.trim() === "") onChange("");
      setQuery("");
    }
    changeOpen(nextOpen);
  };

  const selectedOption = useMemo(
    () => options.find((option) => option.value === value),
    [options, value],
  );

  // Before anything is typed, the list shows every option and the field shows the chosen one
  const isSearching = mode === "text" || hasTyped;
  const searchText = mode === "text" ? value : query;
  const filterText = isSearching ? searchText : "";
  const filteredOptions = useMemo(
    () => filterComboBoxOptions(options, filterText, mode),
    [filterText, mode, options],
  );
  const rows = useMemo(() => groupOptionRows(filteredOptions), [filteredOptions]);

  const inputValue = isSearching ? searchText : (selectedOption?.label ?? query);

  const handleInputChange = (nextValue) => {
    if (mode === "text") onChange(nextValue);
    else setQuery(nextValue);
    if (!open) changeOpen(true);
    setHasTyped(true);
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
    changeOpen(false);
  };

  // Arrow down opens the list. Enter picks the first option that was found, and never sends the form around the field.
  // Tab goes on
  const handleKeyDown = (event) => {
    if (event.key === "ArrowDown") handleOpenChange(true);
    if (!open) return;
    if (event.key === "Tab") handleOpenChange(false);
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (mode === "value" && hasTyped && query.trim() !== "" && filteredOptions.length > 0) pick(filteredOptions[0]);
    else handleOpenChange(false);
  };

  // A click opens the list and selects the name in the field, so that typing starts a new search
  const handleClick = (event) => {
    handleOpenChange(true);
    if (mode === "value" && !hasTyped) event.currentTarget.select();
  };

  return { open, handleOpenChange, inputValue, handleInputChange, handleKeyDown, handleClick, rows, isSelected, pick };
}
