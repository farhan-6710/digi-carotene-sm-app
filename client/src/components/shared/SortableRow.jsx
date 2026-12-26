import { useSortable } from "@dnd-kit/react/sortable";
import { GripVertical } from "lucide-react";

import { ButtonTooltip } from "@/components/shared/ButtonTooltip";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// One row of a SortableList, with the handle that moves it
export function SortableRow({ id, index, label, hasHandle, disabled, className, children }) {
  const { ref, handleRef, isDragging } = useSortable({ id, index, data: { label }, disabled: !hasHandle || disabled });

  return (
    <li
      ref={ref}
      className={cn(
        "flex items-start gap-2 py-2.5",
        isDragging && "rounded-md bg-popover shadow-floating ring-1 ring-border dark:bg-muted",
        className,
      )}
    >
      {hasHandle ? (
        <ButtonTooltip label="Drag to move, or press Space and then the arrow keys">
          <Button
            ref={handleRef}
            type="button"
            variant="ghost"
            size="icon-sm"
            hasTooltip={false}
            aria-label={`Move ${label}`}
            className="touch-area relative -ml-2 cursor-grab touch-none text-muted-foreground aria-disabled:opacity-50"
          >
            <GripVertical aria-hidden="true" />
          </Button>
        </ButtonTooltip>
      ) : null}
      <div className="min-w-0 flex-1">{children}</div>
    </li>
  );
}
