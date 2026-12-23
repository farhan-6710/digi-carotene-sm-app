import { ChevronLeft, ChevronRight } from "lucide-react";

import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { Button } from "@/components/ui/button";
import { POSTS_LIST_PRESETS } from "@/constants/posts/postsViews";

// Which posts the list shows: a month, a week or own dates. listRange: those dates, or undefined for the whole month
export function PostsListPeriod({ year, month, onMonthChange, listRange, onListRangeChange }) {
  const choosePeriod = (period) =>
    period.mode === "month" ? onMonthChange(period.year, period.month) : onListRangeChange(period);
  const moveMonth = (step) => {
    const next = new Date(year, month - 1 + step, 1);
    onMonthChange(next.getFullYear(), next.getMonth() + 1);
  };

  return (
    <div className="order-last flex w-full items-center gap-2 md:order-none md:w-auto">
      {/* Both arrows stand before the month, so its length does not move them */}
      {listRange ? null : (
        <>
          <Button type="button" variant="outline" size="icon" aria-label="Previous month" onClick={() => moveMonth(-1)}>
            <ChevronLeft aria-hidden="true" />
          </Button>
          <Button type="button" variant="outline" size="icon" aria-label="Next month" onClick={() => moveMonth(1)}>
            <ChevronRight aria-hidden="true" />
          </Button>
        </>
      )}
      <PeriodPicker
        label="Dates"
        value={listRange ? { mode: "range", ...listRange } : { mode: "month", year, month }}
        onChange={choosePeriod}
        presets={POSTS_LIST_PRESETS}
        size="default"
      />
    </div>
  );
}
