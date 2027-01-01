import { DataTableHeaderCell } from "@/components/shared/DataTableHeaderCell";
import { cn } from "@/lib/utils";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TABLE_HEADER_CLASS } from "@/constants/shared/tableHeader";

// The column names. A phone shows them inside the rows, so there only the box to select all rows is left
export function DataTableHeader({ columns, gridClass, gridStyle, isWide, onColumnMove }) {
  const selectAll = columns[0].id === "bulk" ? columns[0].header : null;
  const movableIds = onColumnMove ? columns.filter((column) => column.reorderable).map((column) => column.id) : [];

  return (
    <TooltipProvider delayDuration={300}>
      {selectAll ? (
        <div className={cn("flex items-center gap-4 border-b px-card py-2 md:hidden", TABLE_HEADER_CLASS)}>
          {selectAll}
          <span aria-hidden="true">Select all</span>
        </div>
      ) : null}
      <div
        className={cn(
          "hidden items-center gap-4 border-b px-card py-2 md:grid",
          TABLE_HEADER_CLASS,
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
