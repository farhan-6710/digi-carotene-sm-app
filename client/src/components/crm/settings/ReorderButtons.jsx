import { ArrowDown, ArrowUp } from "lucide-react";

import { Button } from "@/components/ui/button";

// The up and down arrows of a list
export function ReorderButtons({ label, isFirst, isLast, disabled, onMove }) {
  return (
    <div className="flex shrink-0 gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={disabled || isFirst}
        onClick={() => onMove(-1)}
        aria-label={`Move ${label} up`}
      >
        <ArrowUp className="size-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={disabled || isLast}
        onClick={() => onMove(1)}
        aria-label={`Move ${label} down`}
      >
        <ArrowDown className="size-4" />
      </Button>
    </div>
  );
}
