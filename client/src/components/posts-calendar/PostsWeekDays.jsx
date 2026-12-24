import { useId, useLayoutEffect, useRef } from "react";
import { format, isSameDay, isToday } from "date-fns";

import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { cn } from "@/lib/utils";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// The days above the hours of a week. They stay on the screen while the hours scroll
export function PostsWeekDays({ days, selectedDate, onSelectDate, className }) {
  const rowRef = useRef(null);
  const indicatorId = useId();
  const selectedDay = serializeUrlDate(selectedDate);

  // On a phone the chosen day can be outside the screen
  useLayoutEffect(() => {
    const day = rowRef.current.querySelector("[aria-pressed=true]");
    const scroller = rowRef.current.closest(".overflow-auto");
    const hoursWidth = rowRef.current.firstElementChild.offsetWidth;
    const isShown =
      day.offsetLeft - hoursWidth >= scroller.scrollLeft &&
      day.offsetLeft + day.offsetWidth <= scroller.scrollLeft + scroller.clientWidth;
    if (!isShown) scroller.scrollLeft = day.offsetLeft - hoursWidth;
  }, [selectedDay]);

  return (
    <div ref={rowRef} data-week-days className={cn("sticky top-0 z-20 grid border-b bg-card", className)}>
      <span className="sticky left-0 z-10 bg-card" />
      {days.map((day) => {
        const isSelected = isSameDay(day, selectedDate);
        return (
          <button
            key={serializeUrlDate(day)}
            type="button"
            aria-pressed={isSelected}
            aria-label={format(day, "EEEE, MMMM d")}
            onClick={() => onSelectDate(day)}
            className="flex cursor-pointer flex-col items-center gap-1 rounded-lg pt-0.5 pb-2 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
          >
            <span className="text-xs text-muted-foreground">{format(day, "EEE")}</span>
            <span
              className={cn(
                "relative isolate grid size-8 place-items-center rounded-full tabular-nums",
                isToday(day) && !isSelected && "text-primary ring-1 ring-primary",
                isSelected && "text-primary-foreground",
              )}
            >
              {isSelected ? <SlidingTabIndicator id={indicatorId} radius={16} className="raised-icon [--face:var(--primary)]" /> : null}
              {format(day, "d")}
            </span>
          </button>
        );
      })}
    </div>
  );
}
