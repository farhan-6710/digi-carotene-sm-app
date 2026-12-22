import { useCallback, useMemo, useState } from "react";

/** Custom date-range popover state for `useDateFiltersTwo`. */
export function useDateFiltersTwoPicker(filter, setFilter) {
  const [pickerRange, setPickerRange] = useState();
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerError, setPickerError] = useState(null);

  const resetPicker = useCallback(() => {
    setPickerError(null);
    setIsPickerOpen(false);
    setPickerRange(undefined);
  }, []);

  const applyDateRange = useCallback(() => {
    if (!pickerRange?.from) {
      setPickerError("Select a start date.");
      return;
    }

    const from = pickerRange.from;
    const to = pickerRange.to ?? pickerRange.from;

    if (to < from) {
      setPickerError("End date must be on or after the start date.");
      return;
    }

    setPickerError(null);
    setIsPickerOpen(false);
    setFilter({ mode: "range", from, to });
  }, [pickerRange, setFilter]);

  const handlePickerRangeChange = useCallback((range) => {
    setPickerRange(range);
    setPickerError(null);
  }, []);

  const handlePickerOpenChange = useCallback(
    (open) => {
      if (open) {
        setPickerRange(
          filter.mode === "range"
            ? { from: filter.from, to: filter.to }
            : undefined,
        );
        setPickerError(null);
      }

      setIsPickerOpen(open);
    },
    [filter],
  );

  const handlePickerKeyDown = useCallback(
    (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        applyDateRange();
      }
    },
    [applyDateRange],
  );

  const pickerProps = useMemo(
    () => ({
      pickerRange,
      isPickerOpen,
      pickerError,
      onApplyDateRange: applyDateRange,
      onPickerRangeChange: handlePickerRangeChange,
      onPickerOpenChange: handlePickerOpenChange,
      onPickerKeyDown: handlePickerKeyDown,
    }),
    [
      applyDateRange,
      handlePickerKeyDown,
      handlePickerOpenChange,
      handlePickerRangeChange,
      isPickerOpen,
      pickerError,
      pickerRange,
    ],
  );

  return { pickerProps, resetPicker };
}
