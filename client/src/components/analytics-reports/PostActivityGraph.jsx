import { useMemo } from "react";
import { getDayOfYear } from "date-fns";

import { weekdayLabels, POST_ACTIVITY_CELL_CLASS } from "@/constants/analytics-reports/postActivity";
import { FadeIn } from "@/components/shared/FadeIn";
import { buildYearActivity } from "@/utils/analytics-reports/postActivityGrid";
import {
  formatPostActivityDate,
  postActivityLevelClasses,
} from "@/utils/analytics-reports/postActivityLevels";
import { PostActivityLegend } from "@/components/analytics-reports/PostActivityLegend";

// On a phone only a part of the year fits, so the graph starts with the weeks before today, not with January
function showThisMonth(graph) {
  if (!graph || !window.matchMedia("(width < 40rem)").matches) return;
  graph.scrollLeft = (getDayOfYear(new Date()) / 365) * graph.scrollWidth - graph.clientWidth + 40;
}

function ActivityCell({ day }) {
  if (!day) {
    return <span className={`${POST_ACTIVITY_CELL_CLASS} rounded-sm bg-transparent`} />;
  }

  const levelClass = postActivityLevelClasses[day.level];
  const tooltip = day.isFuture
    ? `${formatPostActivityDate(day.date)} · Upcoming`
    : `${formatPostActivityDate(day.date)} · ${day.completedCount} post${
        day.completedCount === 1 ? "" : "s"
      } published`;

  return (
    <span
      title={tooltip}
      aria-label={tooltip}
      className={`${POST_ACTIVITY_CELL_CLASS} block rounded-sm ${levelClass} transition-opacity hover:opacity-80`}
    />
  );
}

// Current-year grid of posts published per day (status `posted`, by `posted_date`).
export function PostActivityGraph({ posts }) {
  const { year, weeks, monthLabels } = useMemo(() => buildYearActivity(posts), [posts]);
  const weekCount = weeks.length;

  return (
    <FadeIn className="raised-card p-4 sm:p-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="section-title">
            {year} posts &amp; content activity
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Each square is one day. Darker greens mean more posts published.
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          Based on daily post completions
        </p>
      </div>

      <div ref={showThisMonth} className="overflow-x-auto pb-2">
        <div className="inline-flex min-w-max flex-col gap-2">
          <div
            className="grid w-max gap-1"
            style={{
              gridTemplateColumns: `2rem repeat(${weekCount}, 11px)`,
            }}
          >
            <div aria-hidden="true" />

            {monthLabels.map((month) => (
              <div
                key={month.label}
                className="flex items-end justify-center text-xs leading-none text-muted-foreground"
                style={{
                  gridColumn: `${month.startColumn + 2} / ${month.endColumn + 3}`,
                  gridRow: 1,
                }}
              >
                {month.label}
              </div>
            ))}
          </div>

          <div className="flex gap-1">
            <div className="flex w-8 shrink-0 flex-col gap-1 text-xs leading-none text-muted-foreground">
              {weekdayLabels.map((label, index) => (
                <span
                  key={label}
                  className={`${POST_ACTIVITY_CELL_CLASS} flex items-center ${
                    index % 2 === 0 ? "invisible" : ""
                  }`}
                >
                  {label}
                </span>
              ))}
            </div>

            {weeks.map((week) => (
              <div key={week.index} className="flex flex-col gap-1">
                {week.days.map((day, dayIndex) => (
                  <ActivityCell
                    key={`${week.index}-${dayIndex}-${day?.date ?? "empty"}`}
                    day={day}
                  />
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
