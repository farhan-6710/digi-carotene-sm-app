import { format, isToday } from "date-fns";

import { PostsPhoneDay } from "@/components/posts/PostsPhoneDay";
import { WEEKDAYS } from "@/constants/posts/postsViews";
import { cn } from "@/lib/utils";
import { isPostLate } from "@/utils/dashboard/isPostLate";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

const MAX_DOTS = 3;

// "Wednesday, December 23: 4 posts, 1 late"
function describeDay(day, posts, lateCount) {
  const count = posts.length === 1 ? "1 post" : `${posts.length} posts`;
  return `${format(day, "EEEE, MMMM d")}: ${count}${lateCount > 0 ? `, ${lateCount} late` : ""}`;
}

// The month on a phone: the whole month with dots for the posts, and below it the posts of the chosen day
export function PostsPhoneCalendar({ weeks, postsByDate, selectedDate, onSelectDate, dayPath, canCreate }) {
  const selectedDay = serializeUrlDate(selectedDate);

  return (
    <div>
      <div className="grid grid-cols-7 gap-y-0.5 p-2 text-center">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday} className="py-1 text-xs text-muted-foreground">
            {weekday}
          </span>
        ))}
        {weeks.flat().map((day, index) => {
          if (!day) return <span key={`other-month-${index}`} />;
          const posts = postsByDate[serializeUrlDate(day)] ?? [];
          const lateCount = posts.filter((post) => isPostLate(post)).length;
          const isSelected = serializeUrlDate(day) === selectedDay;

          return (
            <button
              key={serializeUrlDate(day)}
              type="button"
              aria-pressed={isSelected}
              aria-label={describeDay(day, posts, lateCount)}
              onClick={() => onSelectDate(day)}
              className={cn(
                "flex h-12.5 cursor-pointer flex-col items-center justify-center gap-1 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-brand",
                isToday(day) && "font-semibold text-primary",
                isSelected && "raised-icon [--face:var(--primary)] text-primary-foreground",
              )}
            >
              {format(day, "d")}
              <span aria-hidden="true" className="flex h-1.5 gap-0.5">
                {posts.slice(0, MAX_DOTS).map((post) => (
                  <span
                    key={post.id}
                    className={cn("size-1.5 rounded-full", isSelected ? "bg-current" : lateCount > 0 ? "bg-destructive" : "bg-brand")}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <PostsPhoneDay day={selectedDate} posts={postsByDate[selectedDay] ?? []} dayPath={dayPath} canCreate={canCreate} />
    </div>
  );
}
