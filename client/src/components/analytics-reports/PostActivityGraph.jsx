import { useMemo } from "react";
import { format, getDayOfYear, parseISO } from "date-fns";

import { PostActivityLegend } from "@/components/analytics-reports/PostActivityLegend";
import { FadeIn } from "@/components/shared/FadeIn";
import { POST_ACTIVITY_CELL_CLASS, POST_ACTIVITY_COLORS, WEEKDAY_LABELS } from "@/constants/analytics-reports/postActivity";
import { cn } from "@/lib/utils";
import { buildYearActivity } from "@/utils/analytics-reports/postActivityGrid";

// On a phone only a part of the year fits, so the graph starts with the weeks before today, not with January
function showThisMonth(graph) {
  if (!graph || !window.matchMedia("(width < 40rem)").matches) return;
  graph.scrollLeft = (getDayOfYear(new Date()) / 365) * graph.scrollWidth - graph.clientWidth + 40;
}

// The square of one day. A day of another year is an empty place
function DaySquare({ day }) {
  if (!day) return <span className={`${POST_ACTIVITY_CELL_CLASS} rounded-[3px] bg-transparent`} />;

  const posts = `${day.completedCount} ${day.completedCount === 1 ? "post" : "posts"} published`;
  const label = `${format(parseISO(day.date), "EEE, MMM d, yyyy")} · ${day.isFuture ? "Upcoming" : posts}`;
  return (
    <span
      title={label}
      aria-label={label}
      className={`${POST_ACTIVITY_CELL_CLASS} block rounded-[3px] ${POST_ACTIVITY_COLORS[day.level]} transition-opacity hover:opacity-80`}
    />
  );
}

// The names of the months, each above its weeks
function MonthNames({ months, weekCount }) {
  return (
    <div className="grid w-max gap-1" style={{ gridTemplateColumns: `2rem repeat(${weekCount}, 11px)` }}>
      <div aria-hidden="true" />
      {months.map((month) => (
        <div
          key={month.label}
          className="flex items-end justify-center text-xs leading-none text-muted-foreground"
          style={{ gridColumn: `${month.startColumn + 2} / ${month.endColumn + 3}`, gridRow: 1 }}
        >
          {month.label}
        </div>
      ))}
    </div>
  );
}

// The names of the days before the first week. Every second one shows, so they fit
function WeekdayNames() {
  return (
    <div className="flex w-8 shrink-0 flex-col gap-1 text-xs leading-none text-muted-foreground">
      {WEEKDAY_LABELS.map((label, index) => (
        <span key={label} className={cn(POST_ACTIVITY_CELL_CLASS, "flex items-center", index % 2 === 0 && "invisible")}>
          {label}
        </span>
      ))}
    </div>
  );
}

// The posts published on each day of this year, one column for each week
export function PostActivityGraph({ posts }) {
  const { year, weeks, monthLabels } = useMemo(() => buildYearActivity(posts), [posts]);

  return (
    <FadeIn className="card-surface p-4 sm:p-5">
      <h2 className="section-title">{year} posts per day</h2>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">
        Each square is one day. A darker teal means more posts published.
      </p>

      <div ref={showThisMonth} className="overflow-x-auto pb-2">
        <div className="inline-flex min-w-max flex-col gap-2">
          <MonthNames months={monthLabels} weekCount={weeks.length} />
          <div className="flex gap-1">
            <WeekdayNames />
            {weeks.map((week) => (
              <div key={week.index} className="flex flex-col gap-1">
                {week.days.map((day, index) => (
                  <DaySquare key={index} day={day} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 border-t border-border pt-4">
        <PostActivityLegend />
      </div>
    </FadeIn>
  );
}
