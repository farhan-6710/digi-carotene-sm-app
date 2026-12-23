import { useId, useLayoutEffect, useRef } from "react";

import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { cn } from "@/lib/utils";
import { scrollToChosen } from "@/utils/shared/scrollToChosen";

// A row of choices with one active: how a list shows, or which part of it. As high as the buttons next to it, and the
// corners inside follow the ones outside. size "sm" fits inside forms and cards.
// items: { id, label, icon, count, disabled }
export function ViewSwitch({ label, items, value, onChange, size = "md" }) {
  const indicatorId = useId();
  const rowRef = useRef(null);

  // On a phone the chosen item can be outside the row
  useLayoutEffect(() => {
    scrollToChosen(rowRef.current, rowRef.current.querySelector("[aria-pressed=true]"));
  }, [value]);

  return (
    <div
      ref={rowRef}
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex max-w-full gap-0.5 overflow-x-auto rounded-lg border border-border bg-card p-0.75 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        size === "sm" ? "h-8.5" : "h-10",
      )}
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
              "relative isolate inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[7px] px-3 font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:size-4",
              isActive ? "text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {isActive ? <SlidingTabIndicator id={indicatorId} radius={7} className="raised-button raised-pill [--face:var(--primary)]" /> : null}
            {Icon ? <Icon aria-hidden="true" /> : null}
            {text}
            {count === undefined ? null : <span className="tabular-nums">{count}</span>}
          </button>
        );
      })}
    </div>
  );
}
