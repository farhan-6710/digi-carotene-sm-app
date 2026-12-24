import { useId } from "react";

import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { cn } from "@/lib/utils";

// A row of choices with one active: how a list shows, or which part of it. As high as the buttons next to it, and the
// corners inside follow the ones outside. Choices that do not fit go to a second row, so none is hidden.
// items: { id, label, icon, count, disabled }
export function ViewSwitch({ label, items, value, onChange }) {
  const indicatorId = useId();

  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex min-h-10 max-w-full flex-wrap gap-y-1 rounded-[12px] border border-border bg-card p-1 sm:gap-1"
    >
      {items.map(({ id, label: text, icon: Icon, count, disabled }) => {
        const isActive = id === value;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={isActive}
            disabled={disabled}
            onClick={() => onChange(id)}
            className={cn(
              "relative isolate inline-flex min-h-7.25 shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 font-medium sm:px-3.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:size-4",
              isActive ? "text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {isActive ? <SlidingTabIndicator id={indicatorId} radius={8} className="raised-button raised-pill [--face:var(--primary)]" /> : null}
            {Icon ? <Icon aria-hidden="true" /> : null}
            {text}
            {count === undefined ? null : <span className="tabular-nums">{count}</span>}
          </button>
        );
      })}
    </div>
  );
}
