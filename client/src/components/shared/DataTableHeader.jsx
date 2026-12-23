import { useMemo } from "react";

import { DataTableHeaderCell } from "@/components/shared/DataTableHeaderCell";
import { cn } from "@/lib/utils";
import { TooltipProvider } from "@/components/ui/tooltip";

// Column header row; reorderable columns get a move left/right menu.
export function DataTableHeader({
  columns,
  gridClass,
  gridStyle,
  isWide,
  onColumnMove,
}) {
  const reorderableIds = useMemo(
    () =>
      columns
        .filter((column) => column.reorderable && column.id)
        .map((column) => column.id),
    [columns],
  );

  return (
      <TooltipProvider delayDuration={300}>
        <div
          className={cn(
            "grid gap-4 border-b border-border bg-muted/30 py-2 px-4 text-[11px] font-medium tracking-wide text-muted-foreground uppercase sm:px-5",
            isWide ? "min-w-full" : "w-full",
            gridClass,
          )}
          style={gridStyle}
        >
          {columns.map((column, index) => {
            const canReorder =
              Boolean(onColumnMove) &&
              Boolean(column.reorderable) &&
              Boolean(column.id);
            const reorderIndex = column.id
              ? reorderableIds.indexOf(column.id)
              : -1;

            return (
              <DataTableHeaderCell
                key={column.id ?? `${column.label}-${index}`}
                column={column}
                truncate={isWide}
                canReorder={canReorder}
                canMoveLeft={reorderIndex > 0}
                canMoveRight={
                  reorderIndex >= 0 &&
                  reorderIndex < reorderableIds.length - 1
                }
                onMove={
                  canReorder && column.id && onColumnMove
                    ? (direction) =>
                        onColumnMove(column.id, direction)
                    : undefined
                }
              />
            );
          })}
        </div>
      </TooltipProvider>
  );
}
