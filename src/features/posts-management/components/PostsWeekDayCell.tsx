import { PostsWeekDayPostChip } from "@/features/posts-management/components/PostsWeekDayPostChip";
import type { PostsWeekDayCellProps } from "@/features/posts-management/types/postCalendar";
import {
  formatMonthDayLabel,
  getDayLabel,
} from "@/features/posts-management/utils/calendarUtils";
import { comparePostTimes } from "@/features/posts-management/utils/postTimeUtils";
import { cn } from "@/shared/lib/utils";

export function PostsWeekDayCell({
  year,
  month,
  dateNumber,
  slot,
  isSelected,
  statusColors,
  statusText,
  onOpenDay,
  onOpenPost,
}: PostsWeekDayCellProps) {
  const hasClients = Boolean(slot?.clients.length);
  const dayName = getDayLabel(year, month, dateNumber);

  return (
    <div
      role="button"
      tabIndex={0}
      className={cn(
        "group flex min-h-[140px] cursor-pointer flex-col border-r bg-card p-4 text-left transition-colors hover:bg-muted/30",
        isSelected ? "border-2 border-primary" : "border-border/70",
      )}
      aria-label={`View posts for ${dayName} ${formatMonthDayLabel(year, month, dateNumber)}`}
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
        <span className="font-mono">
          {formatMonthDayLabel(year, month, dateNumber)}
        </span>
      </div>

      <div className="mt-3 flex max-h-[160px] flex-1 flex-col gap-1.5 overflow-y-auto pr-1">
        {hasClients ? (
          [...(slot?.clients ?? [])]
            .sort((a, b) => comparePostTimes(a.toBePostedTime, b.toBePostedTime))
            .map((client) => (
              <PostsWeekDayPostChip
                key={client.id}
                client={client}
                statusColors={statusColors}
                statusText={statusText}
                onOpenPost={onOpenPost}
              />
            ))
        ) : (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
            Click to view day
          </div>
        )}
      </div>
    </div>
  );
}
