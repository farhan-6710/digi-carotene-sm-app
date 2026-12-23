import { useId } from "react";

import { PostsMonthDay } from "@/components/posts-calendar/PostsMonthDay";
import { WEEKDAYS } from "@/constants/posts/postsViews";
import { buildMonthDays } from "@/utils/posts/calendarUtils";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// The calendar of a month. A click on a day shows its posts beside it
export function PostsMonthView({ selectedDate, onSelectDate, postsByDate }) {
  const indicatorId = useId();

  return (
    <div className="mt-4 flex min-h-0 flex-1 flex-col">
      <div aria-hidden="true" className="grid shrink-0 grid-cols-7 gap-1 border-b pb-2 text-center text-xs text-muted-foreground">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </div>
      <div className="mt-1 grid min-h-0 flex-1 auto-rows-[3.125rem] grid-cols-7 gap-1 sm:auto-rows-fr">
        {buildMonthDays(selectedDate).map((day) => (
          <PostsMonthDay
            key={serializeUrlDate(day)}
            day={day}
            posts={postsByDate[serializeUrlDate(day)] ?? []}
            selectedDate={selectedDate}
            indicatorId={indicatorId}
            onSelect={() => onSelectDate(day)}
          />
        ))}
      </div>
    </div>
  );
}
