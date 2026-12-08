import { Phantom } from "@/shared/components/Phantom";
import { cn } from "@/shared/lib/utils";
import type { TableRowsSkeletonProps } from "@/shared/types/directory";
import { skeletonRowCount } from "@/shared/utils/skeletonRowCount";

/** Placeholder rows on the table's own grid (enough to fill the screen), lined up with its real header. */
export function TableRowsSkeleton({ columns, gridClass, gridStyle }: TableRowsSkeletonProps) {
  return (
    <Phantom>
      <div className="divide-y divide-border/60">
        {Array.from({ length: skeletonRowCount() }, (_, row) => (
          <div key={row} className={cn("grid items-center gap-4 px-4 py-3 text-sm sm:px-5", gridClass)} style={gridStyle}>
            {columns.map((column, index) => (
              <div key={column.id ?? index} className="min-w-0">
                <span className="inline-block max-w-full truncate">{column.label || "Edit"}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Phantom>
  );
}
