import { PostsCalendarCell } from "@/components/posts/PostsCalendarCell";
import { POST_STATUS_ICONS } from "@/constants/posts/postStatusIcons";
import { statusLabels, statusOptions, statusText } from "@/constants/posts/postsManagement";
import { WEEKDAYS } from "@/constants/posts/postsViews";
import { cn } from "@/lib/utils";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// The month on a computer: one row for each week, with the posts in their days. weeks: from buildMonthWeeks
export function PostsCalendar({ weeks, postsByDate, getDayPath, canCreate }) {
  return (
    <div>
      <div className="grid grid-cols-7 border-b bg-muted/30 text-xs font-medium text-muted-foreground">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday} className="px-3 py-2">
            {weekday}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-px bg-border">
        {weeks.flat().map((day, index) =>
          day ? (
            <PostsCalendarCell
              key={serializeUrlDate(day)}
              day={day}
              posts={postsByDate[serializeUrlDate(day)] ?? []}
              dayPath={getDayPath(day)}
              canCreate={canCreate}
            />
          ) : (
            <div key={`other-month-${index}`} className="bg-background" />
          ),
        )}
      </div>

      <ul className="flex flex-wrap gap-x-4 gap-y-1 border-t px-4 py-3 text-xs text-muted-foreground" aria-label="Signs">
        {statusOptions.map((status) => {
          const Icon = POST_STATUS_ICONS[status];
          return (
            <li key={status} className="flex items-center gap-1.5">
              <Icon className={cn("size-3.5", statusText[status])} aria-hidden="true" />
              {statusLabels[status]}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
