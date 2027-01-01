import { useId } from "react";

import { Badge } from "@/components/reui/badge";
import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { cn } from "@/lib/utils";

// A row of choices with one active: how a list shows, or which part of it. The teal slides to the chosen one.
// As high as the buttons next to it. Choices that do not fit go to a second row, so none is hidden.
// items: { id, label, icon, count, disabled }
export function ViewSwitch({ label, items, value, onChange }) {
  const indicatorId = useId();

  return (
    <div
      role="group"
      aria-label={label}
      className="flex min-h-9 w-fit max-w-full flex-wrap gap-0.5 rounded-md max-md:gap-y-2 border border-input bg-card p-0.5"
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
              "relative isolate touch-area inline-flex min-h-7.25 cursor-pointer items-center gap-1.5 rounded-sm px-2.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-40 sm:px-3 [&_svg]:size-4",
              isActive ? "text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {isActive ? <SlidingTabIndicator id={indicatorId} radius={6} className="raised-primary" /> : null}
            {Icon ? <Icon aria-hidden="true" /> : null}
            {text}
            {count === undefined ? null : (
              <Badge
                className={cn(
                  "h-4.5 min-w-4.5 px-1 tabular-nums",
                  isActive && "border-transparent bg-black/20 text-primary-foreground",
                )}
              >
                {count}
              </Badge>
            )}
          </button>
        );
      })}
    </div>
  );
}
