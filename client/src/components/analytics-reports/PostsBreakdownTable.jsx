import { DataTable } from "@/components/shared/DataTable";
import { cn } from "@/lib/utils";

const GRID_CLASS = "grid-cols-[minmax(0,1.6fr)_minmax(0,0.6fr)_minmax(0,0.7fr)_minmax(0,0.7fr)_minmax(0,0.8fr)]";

// Posts per client or manager, split by status
export function PostsBreakdownTable({ title, rows, emptyMessage, nameHeader }) {
  return (
    <DataTable
      title={title}
      description="See how many posts are out, and how many are still to come."
      gridClass={GRID_CLASS}
      columns={[
        { label: nameHeader },
        { label: "Total", align: "right" },
        { label: "Posted", align: "right" },
        { label: "Scheduled", align: "right" },
        { label: "In progress", align: "right" },
      ]}
      emptyMessage={emptyMessage}
      isEmpty={rows.length === 0}
    >
      {rows.map((row, index) => (
        <div
          key={row.id}
          className={cn("grid items-center gap-4 px-4 py-3 sm:px-5", GRID_CLASS)}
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
