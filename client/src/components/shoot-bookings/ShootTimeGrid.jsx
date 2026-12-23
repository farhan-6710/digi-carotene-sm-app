import { useId } from "react";

import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatClock } from "@/utils/shoot-bookings/shootClockUtils";

// A grid of times to pick one from
export function ShootTimeGrid({
  label,
  times,
  selected,
  onSelect,
  emptyMessage,
  disabled = false,
}) {
  const indicatorId = useId();

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-muted-foreground">{label}</span>
        {times.length > 0 ? (
          <span className="text-xs text-muted-foreground">
            {times.length} {times.length === 1 ? "option" : "options"}
          </span>
        ) : null}
      </div>
      {times.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
          {emptyMessage}
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-2 min-[420px]:grid-cols-4">
          {times.map((time) => (
            <Button
              key={time}
              type="button"
              size="sm"
              variant="outline"
              className={cn("relative isolate", time === selected && "text-primary-foreground hover:text-primary-foreground")}
              disabled={disabled}
              aria-pressed={time === selected}
              onClick={() => onSelect(time)}
            >
              {time === selected ? (
                <SlidingTabIndicator id={indicatorId} className="-inset-px raised-button [--face:var(--primary)]" />
              ) : null}
              {formatClock(time)}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
