import {
  useCallback,
  useMemo,
  useState,
  type KeyboardEvent,
} from "react";
import type { DateRange } from "react-day-picker";
import { useSearchParams } from "react-router";

import {
  checkPickedRange,
  formatListRangeLabel,
} from "@/features/posts-management/utils/postsListDateRangeUtils";
import {
  parsePostsListDateRange,
  setPostsListDateRange,
} from "@/features/posts-management/utils/postsManagementUrlParams";

export function usePostsListDateRange() {
  const [searchParams, setSearchParams] = useSearchParams();
  const appliedRange = useMemo(
    () => parsePostsListDateRange(searchParams),
    [searchParams],
  );

  const [pickerRange, setPickerRange] = useState<DateRange | undefined>();
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerError, setPickerError] = useState<string | null>(null);

  const isDateRangeActive = Boolean(appliedRange?.from);
  const rangeButtonLabel = useMemo(
    () => formatListRangeLabel(appliedRange),
    [appliedRange],
  );

  const writeRange = useCallback(
    (range: { from: Date; to: Date } | null) =>
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          setPostsListDateRange(next, range);
          return next;
        },
        { replace: true },
      ),
    [setSearchParams],
  );

  const clearDateRange = useCallback(() => {
    setPickerError(null);
    setIsPickerOpen(false);
    setPickerRange(undefined);
    writeRange(null);
  }, [writeRange]);

  const applyDateRange = useCallback(() => {
    const checked = checkPickedRange(pickerRange);
    if (!checked.ok) {
      setPickerError(checked.error);
      return;
    }
    setPickerError(null);
    setIsPickerOpen(false);
    writeRange(checked.value);
  }, [pickerRange, writeRange]);

  const handlePickerRangeChange = useCallback((range: DateRange | undefined) => {
    setPickerRange(range);
    setPickerError(null);
  }, []);

  const handlePickerOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        setPickerRange(
          appliedRange?.from
            ? { from: appliedRange.from, to: appliedRange.to ?? appliedRange.from }
            : undefined,
        );
        setPickerError(null);
      }
      setIsPickerOpen(open);
    },
    [appliedRange],
  );

  const handlePickerKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Enter") {
        event.preventDefault();
        applyDateRange();
      }
    },
    [applyDateRange],
  );

  return {
    appliedRange,
    isDateRangeActive,
    rangeButtonLabel,
    pickerRange,
    isPickerOpen,
    pickerError,
    onClearDateRange: clearDateRange,
    onApplyDateRange: applyDateRange,
    onPickerRangeChange: handlePickerRangeChange,
    onPickerOpenChange: handlePickerOpenChange,
    onPickerKeyDown: handlePickerKeyDown,
  };
}
