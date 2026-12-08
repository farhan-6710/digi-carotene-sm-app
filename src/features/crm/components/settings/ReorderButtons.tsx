import { ArrowDown, ArrowUp } from "lucide-react";

import type { ReorderButtonsProps } from "@/features/crm/types/settingsComponents";
import { Button } from "@/shared/ui/button";

export function ReorderButtons({ label, isFirst, isLast, disabled, onMove }: ReorderButtonsProps) {
  return (
    <div className="flex shrink-0 gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-9"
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
        className="size-9"
        disabled={disabled || isLast}
        onClick={() => onMove(1)}
        aria-label={`Move ${label} down`}
      >
        <ArrowDown className="size-4" />
      </Button>
    </div>
  );
}
