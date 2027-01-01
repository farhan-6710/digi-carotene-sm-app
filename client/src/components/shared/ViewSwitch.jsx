import { Badge } from "@/components/reui/badge";
import { cn } from "@/lib/utils";

// A joined row of choices with one active: how a list shows, or which part of it. As high as the buttons next to it.
// Choices that do not fit go to a second row, so none is hidden.
// items: { id, label, icon, count, disabled }
export function ViewSwitch({ label, items, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex w-fit max-w-full flex-wrap rounded-md border border-input bg-card">
      {items.map(({ id, label: text, icon: Icon, count, disabled }) => {
        const isActive = id === value;
        return (
          // Its lines lie on the border of the group (-ml-px, -mt-px), so that two lines are one
          <button
            key={id}
            type="button"
            aria-pressed={isActive}
            disabled={disabled}
            onClick={() => onChange(id)}
            className={cn(
              "relative -mt-px -ml-px touch-area inline-flex h-8.75 grow cursor-pointer items-center justify-center gap-1.5 border-t border-l border-input px-2.5 font-medium transition-colors outline-none first:rounded-l-md last:rounded-r-md focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-40 sm:px-3 [&_svg]:size-4",
              isActive ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {Icon ? <Icon aria-hidden="true" /> : null}
            {text}
            {count === undefined ? null : <Badge className="h-4.5 min-w-4.5 px-1 tabular-nums">{count}</Badge>}
          </button>
        );
      })}
    </div>
  );
}
