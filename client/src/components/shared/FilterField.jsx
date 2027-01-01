import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";

// One filter in the popup of TableFilters: its name, and below it the box with the value.
// onClear: only while the filter is on. It shows an x that clears this filter alone
export function FilterField({ label, onClear, children }) {
  const clear = (event) => {
    // The x goes away, so the popup takes the focus and the keyboard stays inside
    event.currentTarget.closest('[role="dialog"]')?.focus();
    onClear();
  };

  return (
    <div role="group" aria-label={label} className="grid min-w-0 grid-cols-1 gap-1">
      <div className="flex min-h-5 items-center justify-between gap-2">
        <span className={FIELD_LABEL_CLASS}>{label}</span>
        {onClear ? (
          <Button
            type="button"
            variant="link"
            size="inline"
            hasTooltip
            className="text-muted-foreground hover:text-foreground"
            aria-label={`Clear ${label.toLowerCase()}`}
            onClick={clear}
          >
            <X aria-hidden="true" />
          </Button>
        ) : null}
      </div>
      {children}
    </div>
  );
}
