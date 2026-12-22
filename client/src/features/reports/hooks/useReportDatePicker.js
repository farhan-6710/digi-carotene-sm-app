import { useCallback, useState } from "react";

import {
  buildReportRangeSearchParams,
  parseReportDateRangeFromSearchParams,
} from "@/features/reports/utils/reportsUrlParams";

export function useReportDatePicker({
  searchParams,
  setSearchParams,
  appliedRange,
  statusFilter,
  loadReport,
  syncStatusesToUrl,
  setError,
}) {
  const [pickerRange, setPickerRange] = useState(() =>
    parseReportDateRangeFromSearchParams(searchParams),
  );
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const syncRangeToUrl = useCallback(
    (range) => {
      setSearchParams(
        (current) => buildReportRangeSearchParams(range, current),
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const applyDateRange = useCallback(async () => {
    if (!pickerRange?.from) {
      setError("Select a start date for the report.");
      return;
    }

    const from = pickerRange.from;
    const to = pickerRange.to ?? pickerRange.from;

    if (to < from) {
      setError("End date must be on or after the start date.");
      return;
    }

    syncRangeToUrl({ from, to });
    syncStatusesToUrl(statusFilter);
    setIsPickerOpen(false);
    await loadReport(from, to, statusFilter);
  }, [
    loadReport,
    pickerRange,
    setError,
    statusFilter,
    syncRangeToUrl,
    syncStatusesToUrl,
  ]);

  const handlePickerRangeChange = useCallback((range) => {
    setPickerRange(range);
    setError(null);
  }, [setError]);

  const handlePickerOpenChange = useCallback(
    (open) => {
      if (open) {
        setPickerRange(
          appliedRange.from
            ? { from: appliedRange.from, to: appliedRange.to ?? appliedRange.from }
            : undefined,
        );
        setError(null);
      }

      setIsPickerOpen(open);
    },
    [appliedRange.from, appliedRange.to, setError],
  );

  const handlePickerKeyDown = useCallback(
    (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        void applyDateRange();
      }
    },
    [applyDateRange],
  );

  return {
    pickerRange,
    setPickerRange,
    isPickerOpen,
    applyDateRange,
    handlePickerRangeChange,
    handlePickerOpenChange,
    handlePickerKeyDown,
  };
}
