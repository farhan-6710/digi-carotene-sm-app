import {
  POSTS_BREAKDOWN_GRID_CLASS,
  buildPostsBreakdownColumns,
} from "@/constants/analytics-reports/postsBreakdownTable";
import { DataTable } from "@/components/shared/DataTable";
import { cn } from "@/lib/utils";

// Posts per client or manager, split by status
export function PostsBreakdownTable({
  title,
  rows,
  emptyMessage,
  nameHeader,
}) {
  return (
    <DataTable
      title={title}
      description="Post volume by status for the selected period."
      gridClass={POSTS_BREAKDOWN_GRID_CLASS}
      columns={buildPostsBreakdownColumns(nameHeader)}
      emptyMessage={emptyMessage}
      isEmpty={rows.length === 0}
    >
      {rows.map((row, index) => (
        <div
          key={row.id}
          className={cn(
            "grid items-center gap-4 px-4 py-3 sm:px-5",
            POSTS_BREAKDOWN_GRID_CLASS,
            index === 0 && "bg-primary/5",
          )}
        >
          <div className="flex items-center gap-2 text-sm font-medium text-foreground max-md:flex-nowrap!">
            <span
              className={cn(
                "inline-flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                index === 0
                  ? "raised-icon [--face:var(--primary)] text-primary-foreground"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {index + 1}
            </span>
            <span className="min-w-0">
              <span className="block md:truncate">{row.name}</span>
              {row.meta ? (
                <span className="block text-xs font-normal md:truncate text-muted-foreground">
                  {row.meta}
                </span>
              ) : null}
            </span>
          </div>
          <div className="text-right text-sm font-semibold text-foreground">
            {row.total}
          </div>
          <div className="text-right text-sm text-primary">
            {row.posted}
          </div>
          <div className="text-right text-sm text-foreground">
            {row.scheduled}
          </div>
          <div className={cn("text-right text-sm", row.notPosted > 0 ? "text-attention-text" : "text-muted-foreground")}>
            {row.notPosted}
          </div>
        </div>
      ))}
    </DataTable>
  );
}
