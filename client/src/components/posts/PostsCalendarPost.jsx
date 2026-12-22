import { statusColors, statusLabels, statusText } from "@/constants/posts/postsManagement";
import { calculateDelay } from "@/utils/posts/postDelayUtils";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// One post in a day of the calendar: status dot, project, time, status, and a "Delayed" note when posted late
export function PostsCalendarPost({ post, onOpenPost }) {
  const projectName = post.project_name ?? "Unknown project";
  const delay =
    post.status === "posted"
      ? calculateDelay(post.to_be_posted_date, post.to_be_posted_time, post.posted_date, post.posted_time)
      : null;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-background/70 px-3 py-1.5 text-left transition hover:border-ring/50"
          onClick={(event) => {
            event.stopPropagation();
            onOpenPost(post.id);
          }}
          aria-label={`View ${projectName}`}
        >
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "size-2 shrink-0 rounded-full",
                  statusColors[post.status],
                )}
                aria-hidden
              />
              <span className="truncate text-sm font-medium">
                {projectName}
              </span>
            </div>
            {delay?.isDelayed ? (
              <span
                className={cn(
                  "pl-4 text-[10px] font-semibold transition-colors",
                  delay.hours > 24 ? "text-red-500" : "text-amber-500",
                )}
              >
                Delayed
              </span>
            ) : null}
          </div>
          <div className="flex shrink-0 flex-col items-end gap-0.5">
            <span className="font-mono text-[11px] text-muted-foreground">
              {post.to_be_posted_time}
            </span>
            <span
              className={cn(
                "text-[11px] font-semibold",
                statusText[post.status],
              )}
            >
              {statusLabels[post.status]}
            </span>
          </div>
        </button>
      </TooltipTrigger>
      <TooltipContent>
        <p className="font-medium">{projectName}</p>
      </TooltipContent>
    </Tooltip>
  );
}
