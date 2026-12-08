import { PostsManagementStatusLegend } from "@/features/posts-management/components/PostsManagementStatusLegend";
import { PostsWeekDayCell } from "@/features/posts-management/components/PostsWeekDayCell";
import {
  CALENDAR_DAY_COLUMN_WIDTH,
  CALENDAR_WEEK_COLUMN_MIN_WIDTH,
} from "@/features/posts-management/constants/calendarTable";
import { CALENDAR_DAY_LABELS } from "@/features/posts-management/constants/calendar";
import type { PostsManagementWeeksTableProps } from "@/features/posts-management/types/postCalendar";
import { isSameCalendarDay } from "@/features/posts-management/utils/calendarUtils";
import { DirectoryTableTitleBar } from "@/shared/components/DirectoryTableTitleBar";
import { TABLE_HORIZONTAL_SCROLL_CLASS } from "@/shared/constants/directoryTable";
import { TooltipProvider } from "@/shared/ui/tooltip";

export function PostsManagementWeeksTable({
  year,
  month,
  weeks,
  selectedDate,
  getSlot,
  onOpenDay,
  onOpenPost,
  statusColors,
  statusText,
}: PostsManagementWeeksTableProps) {
  const weekCount = weeks.length;
  const gridTemplateColumns = `${CALENDAR_DAY_COLUMN_WIDTH}px repeat(${weekCount}, minmax(${CALENDAR_WEEK_COLUMN_MIN_WIDTH}px, 1fr))`;
  const minTableWidth =
    CALENDAR_DAY_COLUMN_WIDTH + weekCount * CALENDAR_WEEK_COLUMN_MIN_WIDTH;

  return (
    <TooltipProvider>
      <section className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <DirectoryTableTitleBar
          title="Weeks this month"
          description="Open a day or a post."
          headerAside={<PostsManagementStatusLegend />}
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

                  return (
                    <PostsWeekDayCell
                      key={`${dayLabel}-${week.label}-${dateNumber}`}
                      year={year}
                      month={month}
                      dateNumber={dateNumber}
                      slot={getSlot(year, month, dateNumber)}
                      isSelected={isSameCalendarDay(
                        selectedDate,
                        year,
                        month,
                        dateNumber,
                      )}
                      statusColors={statusColors}
                      statusText={statusText}
                      onOpenDay={() => onOpenDay(year, month, dateNumber)}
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
