import { DataTable } from "@/components/shared/DataTable";
import { DataTableRow } from "@/components/shared/DataTableRow";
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
        <DataTableRow
          key={row.id}
          className={GRID_CLASS}
        >
          <div className="flex items-center gap-2 font-semibold max-md:flex-nowrap!">
            <span
              className="w-5 shrink-0 text-xs font-normal text-muted-foreground tabular-nums"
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
          <div className="text-right font-semibold tabular-nums">
            {row.total}
          </div>
          <div className="text-right tabular-nums">
            {row.posted}
          </div>
          <div className="text-right tabular-nums">
            {row.scheduled}
          </div>
          <div className={cn("text-right tabular-nums", row.notPosted > 0 ? "text-warning" : "text-muted-foreground")}>
            {row.notPosted}
          </div>
        </DataTableRow>
      ))}
    </DataTable>
  );
}
