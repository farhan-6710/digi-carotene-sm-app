import { Check, Minus } from "lucide-react";

import { cn } from "@/lib/utils";

// The box of an option in a list: empty, ticked, or a dash when only some are chosen
export function CheckboxIcon({ checked, partial }) {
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
