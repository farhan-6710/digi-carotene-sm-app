import { PostStatusLegend } from "@/components/posts/PostStatusLegend";
import { PostsCalendarDay } from "@/components/posts/PostsCalendarDay";
import {
  CALENDAR_DAY_COLUMN_WIDTH,
  CALENDAR_WEEK_COLUMN_MIN_WIDTH,
} from "@/constants/posts/calendarTable";
import { CALENDAR_DAY_LABELS } from "@/constants/posts/calendar";
import { buildMonthWeeks } from "@/utils/posts/calendarUtils";
import { DataTableTitleBar } from "@/components/shared/DataTableTitleBar";
import { TABLE_HORIZONTAL_SCROLL_CLASS } from "@/constants/shared/dataTable";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";
import { TooltipProvider } from "@/components/ui/tooltip";

// The posts of a month, one column per week. postsByDate: from groupPostsByDate
export function PostsCalendar({ year, month, selectedDate, postsByDate, onOpenDay, onOpenPost }) {
  const weeks = buildMonthWeeks(year, month);
  const weekCount = weeks.length;
  const gridTemplateColumns = `${CALENDAR_DAY_COLUMN_WIDTH}px repeat(${weekCount}, minmax(${CALENDAR_WEEK_COLUMN_MIN_WIDTH}px, 1fr))`;
  const minTableWidth =
    CALENDAR_DAY_COLUMN_WIDTH + weekCount * CALENDAR_WEEK_COLUMN_MIN_WIDTH;

  return (
    <TooltipProvider>
      <section className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <DataTableTitleBar
          title="Weeks this month"
          description="Open a day or a post."
          headerAside={<PostStatusLegend />}
        />
        <div className={TABLE_HORIZONTAL_SCROLL_CLASS}>
        <div style={{ minWidth: minTableWidth }}>
          <div
            className="grid border-b border-border bg-muted/30 text-[11px] font-medium tracking-wide text-muted-foreground uppercase"
            style={{ gridTemplateColumns }}
          >
            <div className="sticky left-0 z-10 border-r border-border bg-card px-4 py-2">
              Day
            </div>
            {weeks.map((week) => (
              <div key={week.label} className="px-4 py-2 text-center">
                <div className="whitespace-nowrap">{week.label}</div>
                <div className="whitespace-nowrap text-[11px] font-normal text-muted-foreground normal-case">
                  {week.range}
                </div>
              </div>
            ))}
          </div>

          <div className="divide-y divide-border/60">
            {CALENDAR_DAY_LABELS.map((dayLabel, dayIndex) => (
              <div
                key={dayLabel}
                className="grid"
                style={{ gridTemplateColumns }}
              >
                <div className="sticky left-0 z-10 flex items-center border-r border-border bg-card px-4 py-6 text-sm font-semibold">
                  {dayLabel}
                </div>
                {weeks.map((week) => {
                  const dateNumber = week.dates[dayIndex];

                  if (!dateNumber) {
                    return (
                      <div
                        key={`${dayLabel}-${week.label}-empty`}
                        className="min-h-[140px] border-r border-border/70 bg-card"
                      />
                    );
                  }

                  const date = new Date(year, month - 1, dateNumber);
                  const dateKey = serializeUrlDate(date);

                  return (
                    <PostsCalendarDay
                      key={dateKey}
                      date={date}
                      posts={postsByDate[dateKey] ?? []}
                      isSelected={dateKey === serializeUrlDate(selectedDate)}
                      onOpenDay={() => onOpenDay(date)}
                      onOpenPost={onOpenPost}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        </div>
      </section>
    </TooltipProvider>
  );
}
