import { CalendarCheck, ChevronLeft, ChevronRight } from "lucide-react";

import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { Button } from "@/components/ui/button";
import { CALENDAR_VIEWS } from "@/constants/posts/postsViews";
import { getCalendarTitle, moveCalendar, showsToday } from "@/utils/posts/calendarUtils";

// The arrows, the title and the month, week or day switch. On a phone the title has a row of its own
export function PostsCalendarToolbar({ view, onViewChange, selectedDate, onSelectDate }) {
  const move = (step) => onSelectDate(moveCalendar(view, selectedDate, step));

  return (
    <div className="grid shrink-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-3 md:grid-cols-[auto_minmax(0,1fr)_auto]">
      <h2
        aria-live="polite"
        className="col-span-2 truncate text-center text-xl md:col-span-1 md:col-start-2 md:row-start-1 lg:text-2xl"
      >
        {getCalendarTitle(view, selectedDate)}
      </h2>
      <div className="flex items-center gap-1 md:col-start-1 md:row-start-1">
        <Button type="button" variant="outline" size="icon" aria-label={`Previous ${view}`} onClick={() => move(-1)}>
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Button type="button" variant="outline" size="icon" aria-label={`Next ${view}`} onClick={() => move(1)}>
          <ChevronRight aria-hidden="true" />
        </Button>
        {/* Last in its row, so nothing moves when it appears */}
        {showsToday(view, selectedDate) ? null : (
          <Button type="button" variant="outline" size="icon" aria-label="Today" title="Today" onClick={() => onSelectDate(new Date())}>
            <CalendarCheck aria-hidden="true" />
          </Button>
        )}
      </div>
      <div className="flex min-w-0 justify-end md:col-start-3 md:row-start-1">
        <ViewSwitch label="Calendar view" items={CALENDAR_VIEWS} value={view} onChange={onViewChange} />
      </div>
    </div>
  );
}
