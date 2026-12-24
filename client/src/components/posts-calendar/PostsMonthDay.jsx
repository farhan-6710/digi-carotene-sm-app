import { format, isSameDay, isSameMonth, isToday } from "date-fns";

import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { cn } from "@/lib/utils";
import { isPostLate } from "@/utils/dashboard/isPostLate";
import { getPostColor } from "@/utils/posts/postColor";

const MAX_DOTS = 4;

// "Wednesday, December 23: 4 posts, 1 late"
function describeDay(day, posts) {
  const lateCount = posts.filter((post) => isPostLate(post)).length;
  const count = posts.length === 1 ? "1 post" : `${posts.length} posts`;
  return `${format(day, "EEEE, MMMM d")}: ${count}${lateCount > 0 ? `, ${lateCount} late` : ""}`;
}

// One day of the month: its number, and a dot for each post in the colour of its status. Five posts are "3 dots +2".
// indicatorId: the same for all days, so the mark of the chosen day slides
export function PostsMonthDay({ day, posts, selectedDate, indicatorId, onSelect }) {
  const isSelected = isSameDay(day, selectedDate);
  const dotCount = posts.length > MAX_DOTS ? MAX_DOTS - 1 : posts.length;

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      aria-current={isToday(day) ? "date" : undefined}
      aria-label={describeDay(day, posts)}
      onClick={onSelect}
      className={cn(
        "relative isolate flex min-h-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary sm:gap-1.5",
        !isSelected && "hover:bg-secondary/60",
      )}
    >
      {isSelected ? <SlidingTabIndicator id={`${indicatorId}-day`} radius={12} className="bg-secondary" /> : null}
      <span
        className={cn(
          "relative isolate grid size-7 shrink-0 place-items-center rounded-full tabular-nums sm:size-8",
          !isSameMonth(day, selectedDate) && "text-muted-foreground",
          isToday(day) && !isSelected && "text-primary ring-1 ring-primary",
          isSelected && "text-primary-foreground",
        )}
      >
        {isSelected ? (
          <SlidingTabIndicator id={`${indicatorId}-number`} radius={16} className="raised-icon [--face:var(--primary)]" />
        ) : null}
        {format(day, "d")}
      </span>
      <span aria-hidden="true" className="flex h-1.5 items-center gap-0.5 sm:gap-1">
        {posts.slice(0, dotCount).map((post) => (
          <span key={post.id} className="size-1.5 rounded-full" style={{ backgroundColor: getPostColor(post) }} />
        ))}
        {posts.length > dotCount ? (
          <span className="text-[10px] leading-none text-muted-foreground">+{posts.length - dotCount}</span>
        ) : null}
      </span>
    </button>
  );
}
