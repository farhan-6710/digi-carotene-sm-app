import { LEADS_VIEW_OPTIONS as OPTIONS } from "@/features/crm/constants/leadList";
import type { LeadsViewToggleProps } from "@/features/crm/types/listComponents";
import { cn } from "@/shared/lib/utils";

export function LeadsViewToggle({ view, onChange }: LeadsViewToggleProps) {
  return (
    <div role="group" aria-label="Leads view" className="inline-flex rounded-full border border-border bg-card p-0.5">
      {OPTIONS.map(({ view: option, label, Icon }) => (
        <button
          key={option}
          type="button"
          aria-pressed={view === option}
          onClick={() => onChange(option)}
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors",
            view === option
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
  );
}
