import { Check, Minus } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import type { SelectionMarkProps } from "@/shared/types/selectControls";

export function SelectionMark({ checked, partial }: SelectionMarkProps) {
  return (
    <span
      className={cn(
        "flex size-4 shrink-0 items-center justify-center rounded border transition-colors",
        checked || partial
          ? "border-primary bg-primary text-primary-foreground"
          : "border-muted-foreground/40 bg-background",
      )}
    >
      {checked ? <Check className="size-2.5 stroke-[3.5]" /> : null}
      {partial && !checked ? <Minus className="size-2.5 stroke-[3.5]" /> : null}
    </span>
  );
}
