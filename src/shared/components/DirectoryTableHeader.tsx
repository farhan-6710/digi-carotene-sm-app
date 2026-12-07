import { useMemo } from "react";

import { DirectoryTableHeaderCell } from "@/shared/components/DirectoryTableHeaderCell";
import { cn } from "@/shared/lib/utils";
import type { DirectoryTableHeaderProps } from "@/shared/types/directory";
import { TooltipProvider } from "@/shared/ui/tooltip";

/** Column header row; reorderable columns get a move left/right menu. */
export function DirectoryTableHeader({
  columns,
  gridClass,
  gridStyle,
  divided,
  isWide,
  onColumnMove,
}: DirectoryTableHeaderProps) {
  const reorderableIds = useMemo(
    () =>
      columns
        .filter((column) => column.reorderable && column.id)
        .map((column) => column.id as string),
    [columns],
  );
  const truncateHeaders = isWide;

  return (
      <TooltipProvider delayDuration={300}>
        <div
          className={cn(
            "grid bg-muted px-6 text-xs font-semibold tracking-wider text-muted-foreground border-b border-border",
            isWide ? "min-w-full" : "w-full",
            divided
              ? "items-stretch divide-x divide-border"
              : "gap-4 py-3",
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
              <DirectoryTableHeaderCell
                key={column.id ?? `${column.label}-${index}`}
                column={column}
                index={index}
                divided={divided}
                truncate={truncateHeaders}
                canReorder={canReorder}
                canMoveLeft={reorderIndex > 0}
                canMoveRight={
                  reorderIndex >= 0 &&
                  reorderIndex < reorderableIds.length - 1
                }
                onMove={
                  canReorder && column.id && onColumnMove
                    ? (direction) =>
                        onColumnMove(column.id as string, direction)
                    : undefined
                }
              />
            );
          })}
        </div>
      </TooltipProvider>
  );
}
