import { format, isBefore, isToday, startOfToday } from "date-fns";
import { Plus } from "lucide-react";
import { Link } from "react-router";

import { PostsCalendarPost } from "@/components/posts/PostsCalendarPost";
import { Button } from "@/components/ui/button";
import { buildAddPostsPath } from "@/constants/routes/postsRoutes";
import { cn } from "@/lib/utils";

// More posts than this stand behind "2 more"
const MAX_SHOWN = 3;

// One day of the calendar with its first posts. The date opens the day, the plus adds a post to it
export function PostsCalendarCell({ day, posts, dayPath, canCreate }) {
  const dayName = format(day, "EEEE, MMMM d");
  const isPast = isBefore(day, startOfToday());
  const moreCount = posts.length - MAX_SHOWN;

  return (
    <div className="group flex min-h-32 min-w-0 flex-col gap-1 bg-card p-1.5">
      <div className="flex items-center justify-between">
        <Link
          to={dayPath}
          aria-label={`${dayName}: ${posts.length === 1 ? "1 post" : `${posts.length} posts`}. Open the day`}
          aria-current={isToday(day) ? "date" : undefined}
          className={cn(
            "grid h-7 min-w-7 place-items-center rounded-sm px-1.5 font-semibold outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-brand",
            isToday(day) && "raised-icon [--face:var(--primary)] text-primary-foreground",
            isPast && "font-normal text-muted-foreground",
          )}
        >
          {format(day, "d")}
        </Link>
        {canCreate ? (
          <Button
            asChild
            variant="ghost"
            size="icon-sm"
            className="size-7 text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
          >
            <Link to={buildAddPostsPath({ date: day })} aria-label={`Add a post on ${dayName}`}>
              <Plus aria-hidden="true" />
            </Link>
          </Button>
        ) : null}
      </div>

      {posts.slice(0, MAX_SHOWN).map((post) => (
        <PostsCalendarPost key={post.id} post={post} />
      ))}
      {moreCount > 0 ? (
        <Link to={dayPath} className="px-1.5 text-xs font-semibold text-primary hover:underline">
          {moreCount} more
        </Link>
      ) : null}
      {posts.length === 0 && !isPast ? <p className="px-1.5 text-xs text-muted-foreground">No posts</p> : null}
    </div>
  );
}
