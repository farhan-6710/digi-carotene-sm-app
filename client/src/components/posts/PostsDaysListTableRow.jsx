import { POSTS_DAYS_LIST_TABLE } from "@/constants/posts/postsDaysListTable";
import {
  statusColors,
  statusLabels,
  statusText,
} from "@/constants/posts/postsManagement";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { cn } from "@/lib/utils";

// One day in the list view of the calendar. A click opens the posts of that day
export function PostsDaysListTableRow({
  dateLabel,
  dayLabel,
  postCount,
  statusMix,
  href,
}) {
  return (
    <DataTableRow
      to={href}
      className={cn(
        "grid grid-cols-1 items-center gap-2 px-4 py-3 sm:items-center sm:gap-4 sm:px-6 sm:py-4",
        POSTS_DAYS_LIST_TABLE.gridClass,
      )}
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground">{dateLabel}</p>
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm text-muted-foreground">{dayLabel}</p>
      </div>

      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">
          {postCount === 0
            ? "No posts"
            : `${postCount} post${postCount === 1 ? "" : "s"}`}
        </p>
      </div>

      <div className="min-w-0">
        {statusMix.length === 0 ? (
          <p className="text-sm text-muted-foreground">—</p>
        ) : (
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm font-semibold">
            {statusMix.map((item, index) => (
              <span key={item.status} className="contents">
                {index > 0 ? (
                  <span className="font-normal text-muted-foreground">·</span>
                ) : null}
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={cn(
                      "size-1.5 shrink-0 rounded-full",
                      statusColors[item.status],
                    )}
                    aria-hidden
                  />
                  <span className={statusText[item.status]}>
                    {item.count} {statusLabels[item.status]}
                  </span>
                </span>
              </span>
            ))}
          </div>
        )}
      </div>
    </DataTableRow>
  );
}
