import { format, isSameDay } from "date-fns";
import { Link } from "react-router";

import { PostBlock } from "@/components/posts-calendar/PostBlock";
import { POST_AVAILABLE_TIMES } from "@/constants/posts/postSchedule";
import { buildAddPostsPath } from "@/constants/routes/postsRoutes";
import { usePermission } from "@/hooks/shared/usePermission";
import { cn } from "@/lib/utils";
import { getPostsOfHour } from "@/utils/posts/postsCalendar";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// One hour of the week or the day, with its posts. A click on the free space adds a post at that time.
// hour null: the posts without a time. getPosts(day): the posts of a day
export function PostsHour({ hour, label, days, getPosts, selectedDate, isWeek, className }) {
  const canAdd = usePermission().can("posts.create") && POST_AVAILABLE_TIMES.includes(label);

  return (
    <div data-hour={hour} className={cn("grid", hour === null ? "min-h-8" : "min-h-16", className)}>
      <span className="sticky left-0 z-10 bg-card pr-2 text-right text-xs whitespace-nowrap text-muted-foreground">{label}</span>
      {days.map((day) => (
        <div
          key={serializeUrlDate(day)}
          className={cn(
            "relative flex min-w-0 flex-col gap-1 border-t border-dashed p-1",
            isWeek && "border-l [border-left-style:solid]",
            isWeek && isSameDay(day, selectedDate) && "bg-secondary/40",
          )}
        >
          {/* Left out of the Tab order: "Add post" beside the calendar does the same with one stop */}
          {canAdd ? (
            <Link
              to={buildAddPostsPath({ date: day, time: label })}
              tabIndex={-1}
              aria-label={`Add a post on ${format(day, "MMMM d")} at ${label}`}
              className="absolute inset-0 hover:bg-secondary/60"
            />
          ) : null}
          {getPostsOfHour(getPosts(day), hour).map((post) => (
            <PostBlock key={post.id} post={post} isSmall={isWeek} />
          ))}
        </div>
      ))}
    </div>
  );
}
