import { DataTableHeaderCell } from "@/components/shared/DataTableHeaderCell";
import { cn } from "@/lib/utils";
import { TooltipProvider } from "@/components/ui/tooltip";

// The column names. A phone shows them inside the rows, so there only the box to select all rows is left
export function DataTableHeader({ columns, gridClass, gridStyle, isWide, onColumnMove }) {
  const selectAll = columns[0].id === "bulk" ? columns[0].header : null;
  const movableIds = onColumnMove ? columns.filter((column) => column.reorderable).map((column) => column.id) : [];

  return (
    <TooltipProvider delayDuration={300}>
      {selectAll ? (
        <div className="flex items-center gap-4 border-b bg-muted/30 px-4 py-2 text-xs text-muted-foreground sm:px-5 md:hidden">
          {selectAll}
          <span aria-hidden="true">Select all</span>
        </div>
      ) : null}
      <div
        className={cn(
          "hidden gap-4 border-b bg-muted/30 px-4 py-2 text-xs font-medium text-muted-foreground sm:px-5 md:grid",
          isWide ? "min-w-full" : "w-full",
          gridClass,
        )}
        style={gridStyle}
      >
        {columns.map((column, index) => (
          <DataTableHeaderCell
            key={column.id ?? `${column.label}-${index}`}
            column={column}
            truncate={isWide}
            canMoveLeft={movableIds.indexOf(column.id) > 0}
            canMoveRight={movableIds.indexOf(column.id) < movableIds.length - 1}
            onMove={movableIds.includes(column.id) ? (direction) => onColumnMove(column.id, direction) : undefined}
          />
        ))}
      </div>
    </TooltipProvider>
  );
}
