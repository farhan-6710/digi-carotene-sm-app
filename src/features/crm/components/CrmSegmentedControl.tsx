import type { CrmSegmentedControlProps } from "@/features/crm/types/components";
import { cn } from "@/shared/lib/utils";

/** Compact pill switcher (composer tabs, timeline filters). */
export function CrmSegmentedControl<T extends string>({ label, items, value, onChange }: CrmSegmentedControlProps<T>) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex max-w-full gap-0.5 overflow-x-auto rounded-lg bg-muted p-0.5">
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors",
              active ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {Icon ? <Icon className="size-3.5" aria-hidden="true" /> : null}
            {item.label}
            {item.count !== undefined ? <span className="text-muted-foreground tabular-nums">{item.count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
