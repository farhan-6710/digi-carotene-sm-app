import { cn } from "@/lib/utils";

// One project or plan on the team member page. A click ends it, unless it is disabled
export function ActiveAssignmentTag({
  label,
  meta,
  disabled,
  onSelect,
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      title={meta ? `${label} · ${meta}` : label}
      className={cn(
        "inline-flex max-w-full cursor-pointer items-center gap-2 rounded-full border border-border/80 bg-secondary/40 px-3 py-1.5 text-left text-sm font-medium text-foreground shadow-xs transition-colors",
        "hover:border-primary/30 hover:bg-secondary/80 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25",
        "disabled:pointer-events-none disabled:opacity-50",
      )}
    >
      <span className="truncate">{label}</span>
      {meta ? (
        <span className="hidden shrink-0 text-[11px] font-normal text-muted-foreground sm:inline">
          {meta}
        </span>
      ) : null}
    </button>
  );
}
