import { useState } from "react";

import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// One column name, with a tooltip when it is cut off. A column with onMove opens its menu with a click, a key or a
// right-click
export function DataTableHeaderCell({ column, truncate, canMoveLeft, canMoveRight, onMove }) {
  const cellClass = cn("min-w-0", column.align === "right" && "text-right");

  if (column.header) return <div className={cellClass}>{column.header}</div>;

  return (
    <div className={cellClass}>
      {onMove ? (
        <MovableName
          column={column}
          truncate={truncate}
          canMoveLeft={canMoveLeft}
          canMoveRight={canMoveRight}
          onMove={onMove}
        />
      ) : (
        <Tooltip>
          <TooltipTrigger asChild>
            <span className={cn("inline-block max-w-full", truncate && "truncate")}>{column.label}</span>
          </TooltipTrigger>
          <TooltipContent side="top">{column.title ?? column.label}</TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}

// The name as a button, with a menu to move the column
function MovableName({ column, truncate, canMoveLeft, canMoveRight, onMove }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const fullName = column.title ?? column.label;

  const openWithRightClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsMenuOpen(true);
  };

  return (
    <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                "max-w-full rounded-sm text-left text-xs font-medium text-muted-foreground",
                "outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary",
                column.align === "right" && "ml-auto text-right",
                truncate && "block truncate",
              )}
              aria-haspopup="menu"
              aria-label={`${fullName}. Open column menu to reorder`}
              onContextMenu={openWithRightClick}
            >
              {column.label}
            </button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent side="top">{fullName}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="start" className="min-w-40">
        <DropdownMenuItem disabled={!canMoveLeft} onSelect={() => onMove("left")}>
          Move left
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!canMoveRight} onSelect={() => onMove("right")}>
          Move right
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
