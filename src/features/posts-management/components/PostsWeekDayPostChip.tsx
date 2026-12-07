import { statusLabels } from "@/features/posts-management/constants/postsManagement";
import type { PostsWeekDayPostChipProps } from "@/features/posts-management/types/postCalendar";
import { calculateDelay } from "@/features/posts-management/utils/postDelayUtils";
import { cn } from "@/shared/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

/** One post in a calendar day: status dot, name, time, status and a "Delayed" note when posted late. */
export function PostsWeekDayPostChip({ client, statusColors, statusText, onOpenPost }: PostsWeekDayPostChipProps) {
  const delay =
    client.status === "posted"
      ? calculateDelay(
          client.toBePostedDate,
          client.toBePostedTime,
          client.postedDate,
          client.postedTime,
        )
      : null;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-background/70 px-3 py-1.5 text-left transition hover:border-ring/50"
          onClick={(event) => {
            event.stopPropagation();
            onOpenPost(client.id);
          }}
          aria-label={`View ${client.name}`}
        >
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "size-2 shrink-0 rounded-full",
                  statusColors[client.status],
                )}
                aria-hidden
              />
              <span className="truncate text-sm font-medium">
                {client.name}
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
              {client.toBePostedTime}
            </span>
            <span
              className={cn(
                "text-[11px] font-semibold",
                statusText[client.status],
              )}
            >
              {statusLabels[client.status]}
            </span>
          </div>
        </button>
      </TooltipTrigger>
      <TooltipContent>
        <p className="font-medium">{client.name}</p>
      </TooltipContent>
    </Tooltip>
  );
}
