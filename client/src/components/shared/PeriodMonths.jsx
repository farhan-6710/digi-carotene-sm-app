import { useState } from "react";
import { format } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);

// A year with its twelve months, inside PeriodPicker
export function PeriodMonths({ value, onChoose }) {
  const [year, setYear] = useState(value?.year ?? new Date().getFullYear());

  return (
    <div className="min-w-60 space-y-2 p-3">
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Previous year"
          onClick={() => setYear(year - 1)}
        >
          <ChevronLeft />
        </Button>
        <span className="font-semibold tabular-nums">{year}</span>
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Next year" onClick={() => setYear(year + 1)}>
          <ChevronRight />
        </Button>
      </div>
      <div className="grid grid-cols-3 gap-1">
        {MONTHS.map((month) => {
          const isChosen = value?.mode === "month" && value.year === year && value.month === month;
          return (
            <Button
              key={month}
              type="button"
              size="sm"
              variant={isChosen ? "primary" : "ghost"}
              aria-pressed={isChosen}
              onClick={() => onChoose({ mode: "month", year, month })}
            >
              {format(new Date(year, month - 1, 1), "MMM")}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
