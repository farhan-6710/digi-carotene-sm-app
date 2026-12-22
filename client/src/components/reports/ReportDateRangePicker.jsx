import { useState } from "react";
import { CalendarRange } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { findReportRangeError } from "@/utils/reports/reportFilters";
import { formatReportRange } from "@/utils/reports/reportsFormat";

// The button with the days of the report, and the calendar to choose others. Nothing changes until Apply or Enter
export function ReportDateRangePicker({ range, onApply, isLoading }) {
  const [isOpen, setIsOpen] = useState(false);
  const [pickedRange, setPickedRange] = useState(undefined);
  const [error, setError] = useState(null);

  const pickRange = (newRange) => {
    setPickedRange(newRange);
    setError(null);
  };

  // Always open with the days of the report on the screen
  const changeOpen = (open) => {
    if (open) pickRange(range ?? undefined);
    setIsOpen(open);
  };

  const applyRange = () => {
    const rangeError = findReportRangeError(pickedRange);
    if (rangeError) return setError(rangeError);

    setIsOpen(false);
    onApply({ from: pickedRange.from, to: pickedRange.to ?? pickedRange.from });
  };

  const applyOnEnter = (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    applyRange();
  };

  return (
    <Popover open={isOpen} onOpenChange={changeOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className={cn(
            "h-11 gap-2.5 rounded-full border-ring/60 bg-card px-5 text-sm font-semibold shadow-sm",
            !range && "text-muted-foreground",
          )}
        >
          <CalendarRange className="size-5 shrink-0" aria-hidden="true" />
          <span>{formatReportRange(range)}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto border-muted-foreground/10 p-0 shadow-2xl"
        align="end"
        onKeyDown={applyOnEnter}
      >
        <Calendar
          mode="range"
          selected={pickedRange}
          defaultMonth={pickedRange?.from}
          numberOfMonths={2}
          onSelect={pickRange}
          className="rounded-md border-none"
        />
        <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3">
          {error ? (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">Click Apply to confirm your selected date range.</p>
          )}
          <Button
            type="button"
            size="sm"
            className="rounded-full"
            onClick={applyRange}
            disabled={!pickedRange?.from || isLoading}
          >
            {isLoading ? "Loading..." : "Apply"}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
