import { useLayoutEffect, useRef } from "react";

import { PostsHour } from "@/components/posts-calendar/PostsHour";
import { PostsWeekDays } from "@/components/posts-calendar/PostsWeekDays";
import { formatHourLabel } from "@/constants/posts/postSchedule";
import { cn } from "@/lib/utils";
import { getPostsOfHour } from "@/utils/posts/calendarUtils";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const WORK_STARTS = 9;
const WEEK_COLUMNS = "grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]";
const DAY_COLUMNS = "grid-cols-[3.5rem_minmax(0,1fr)]";

// A week or a day hour by hour. An hour gets higher when many posts are planned in it, so none hides another.
// days: seven for a week, one for a day
export function PostsHoursView({ days, selectedDate, onSelectDate, postsByDate, canCreate }) {
  const scrollerRef = useRef(null);
  const isWeek = days.length > 1;
  const columns = isWeek ? WEEK_COLUMNS : DAY_COLUMNS;
  const getPosts = (day) => postsByDate[serializeUrlDate(day)] ?? [];
  const hasPostsWithoutTime = days.some((day) => getPostsOfHour(getPosts(day), null).length > 0);

  // Start at the first post, or at the working hours when there is none
  const firstHour = HOURS.find((hour) => days.some((day) => getPostsOfHour(getPosts(day), hour).length > 0)) ?? WORK_STARTS;
  const firstDay = serializeUrlDate(days[0]);
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const row = scroller.querySelector(`[data-hour="${firstHour}"]`);
    const daysHeight = scroller.querySelector("[data-week-days]")?.offsetHeight ?? 0;
    scroller.scrollTop = row.offsetTop - daysHeight;
  }, [firstDay, firstHour]);

  const hourProps = { days, getPosts, selectedDate, isWeek, canCreate, className: columns };

  return (
    <div ref={scrollerRef} className="relative mt-4 h-[60dvh] min-h-0 overflow-auto sm:h-auto sm:flex-1">
      <div className={cn(isWeek && "min-w-184 sm:min-w-160")}>
        {isWeek ? <PostsWeekDays days={days} selectedDate={selectedDate} onSelectDate={onSelectDate} className={columns} /> : null}
        {hasPostsWithoutTime ? <PostsHour hour={null} label="No time" {...hourProps} /> : null}
        {HOURS.map((hour) => (
          <PostsHour key={hour} hour={hour} label={formatHourLabel(hour, 0)} {...hourProps} />
        ))}
      </div>
    </div>
  );
}
