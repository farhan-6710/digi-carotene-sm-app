import { CalendarRange, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// A button that opens a calendar to pick a first and a last day
export function DateRangePicker({
  open,
  onOpenChange,
  range,
  rangeLabel,
  isActive,
  onRangeChange,
  onApply,
  onClear,
  onKeyDown,
  error,
  bare = false,
}) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      {isActive ? (
        <div
          className={cn(
            "inline-flex h-8 items-center overflow-hidden font-medium",
            bare ? "rounded-full bg-primary text-sm text-primary-foreground shadow-xs" : "rounded-lg border border-primary bg-primary/10 text-xs text-primary",
          )}
        >
          <PopoverTrigger asChild>
            <button
              type="button"
              className={cn("inline-flex h-full cursor-pointer items-center gap-1.5 px-2.5 transition", bare ? "pl-3.5 hover:bg-white/10" : "hover:bg-primary/15")}
            >
              <CalendarRange className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">{rangeLabel}</span>
            </button>
          </PopoverTrigger>
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onClear();
            }}
            className={cn("inline-flex h-full cursor-pointer items-center border-l px-2 transition", bare ? "border-white/20 pr-3 hover:bg-white/10" : "border-primary/20 hover:bg-primary/15")}
            aria-label="Clear date range"
          >
            <X className="size-3" />
          </button>
        </div>
      ) : (
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 font-medium text-muted-foreground transition-colors hover:text-foreground",
              bare ? "rounded-full px-3.5 text-sm" : "rounded-lg border border-border bg-card px-2.5 text-xs",
            )}
          >
            <CalendarRange className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">{rangeLabel}</span>
          </button>
        </PopoverTrigger>
      )}
      <PopoverContent
        className="z-[80] w-auto border-muted-foreground/10 p-0 shadow-2xl"
        align="end"
        onKeyDown={onKeyDown}
      >
        <Calendar
          mode="range"
          selected={range}
          defaultMonth={range?.from}
          numberOfMonths={2}
          onSelect={onRangeChange}
          className="rounded-md border-none"
        />
        <div className="space-y-2 border-t border-border px-4 py-3">
          {error ? (
            <p className="text-xs text-destructive">{error}</p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Pick a start and end date, then apply.
            </p>
          )}
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="rounded-full"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              className="rounded-full"
              onClick={onApply}
              disabled={!range?.from}
            >
              Apply
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
