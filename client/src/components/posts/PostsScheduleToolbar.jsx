import { ChevronLeft, ChevronRight } from "lucide-react";

import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { Button } from "@/components/ui/button";
import { POSTS_LIST_PRESETS, POSTS_VIEWS } from "@/constants/posts/postsViews";

// Calendar or list first, so the switch never moves, then the month and the filters. The list also takes a week or own dates.
// listRange: those dates, or undefined for the whole month
export function PostsScheduleToolbar({ view, onViewChange, year, month, onMonthChange, listRange, onListRangeChange, filters }) {
  const isList = view === "list";
  const range = isList ? listRange : undefined;

  const choosePeriod = (period) =>
    period.mode === "month" ? onMonthChange(period.year, period.month) : onListRangeChange(period);
  const moveMonth = (step) => {
    const next = new Date(year, month - 1 + step, 1);
    onMonthChange(next.getFullYear(), next.getMonth() + 1);
  };

  return (
    <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
      <ViewSwitch label="View" items={POSTS_VIEWS} value={view} onChange={onViewChange} />
      <div className="flex w-full flex-wrap items-center gap-2 md:w-auto md:flex-1">
        {/* Both arrows stand before the month, so its length does not move them */}
        {range ? null : (
          <>
            <Button type="button" variant="outline" size="icon" aria-label="Month before" onClick={() => moveMonth(-1)}>
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button type="button" variant="outline" size="icon" aria-label="Next month" onClick={() => moveMonth(1)}>
              <ChevronRight aria-hidden="true" />
            </Button>
          </>
        )}
        <PeriodPicker
          label={isList ? "Dates" : "Month"}
          value={range ? { mode: "range", ...range } : { mode: "month", year, month }}
          onChange={choosePeriod}
          presets={isList ? POSTS_LIST_PRESETS : []}
          hasDates={isList}
          size="default"
        />
        <div className="ml-auto">{filters}</div>
      </div>
    </div>
  );
}
