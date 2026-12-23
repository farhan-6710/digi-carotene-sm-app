import { format } from "date-fns";

import { PostsCalendarPost } from "@/components/posts/PostsCalendarPost";
import { cn } from "@/lib/utils";

// One day of the calendar with its posts. A click opens the day
export function PostsCalendarDay({ date, posts, isSelected, onOpenDay, onOpenPost }) {
  const dateLabel = format(date, "MMMM d");

  return (
    <div
      role="button"
      tabIndex={0}
      className={cn(
        "group flex min-h-[140px] cursor-pointer flex-col border-r bg-card p-4 text-left transition-colors hover:bg-muted/30",
        isSelected ? "border-2 border-primary" : "border-border/70",
      )}
      aria-label={`View posts for ${format(date, "EEE")} ${dateLabel}`}
      aria-current={isSelected ? "date" : undefined}
      onClick={onOpenDay}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpenDay();
        }
      }}
    >
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Date</span>
        <span className="font-mono">{dateLabel}</span>
      </div>

      <div className="mt-3 flex max-h-[160px] flex-1 flex-col gap-1.5 overflow-y-auto pr-1">
        {posts.length > 0 ? (
          posts.map((post) => <PostsCalendarPost key={post.id} post={post} onOpenPost={onOpenPost} />)
        ) : (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
            Click to view day
          </div>
        )}
      </div>
    </div>
  );
}
