import type { SegmentedControlProps } from "@/shared/types/navigation";
import { cn } from "@/shared/lib/utils";
import { SEGMENTED_SIZE_CLASS } from "@/shared/constants/segmentedControl";

/** One pill bar of options; the active one is filled with primary. View modes, periods, tabs, small filters. */
export function SegmentedControl<T extends string>({
  label,
  items,
  value,
  onChange,
  size = "md",
  children,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-border bg-card shadow-xs",
        SEGMENTED_SIZE_CLASS[size].bar,
      )}
    >
      {items.map(({ id, label: text, icon: Icon, count, disabled }) => {
        const active = id === value;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={() => onChange(id)}
            className={cn(
              "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
              SEGMENTED_SIZE_CLASS[size].option,
              active ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {Icon ? <Icon aria-hidden="true" /> : null}
            {text}
            {count === undefined ? null : <span className={cn("tabular-nums", !active && "text-muted-foreground/70")}>{count}</span>}
          </button>
        );
      })}
      {children ? (
        <>
          <span className="mx-1 h-5 w-px shrink-0 bg-border" aria-hidden="true" />
          {children}
        </>
      ) : null}
    </div>
  );
}
