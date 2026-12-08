import type { CrmSettingsRailProps } from "@/features/crm/types/settingsComponents";
import { cn } from "@/shared/lib/utils";

/** Section list: left rail on desktop, scrolling row on small screens. */
export function CrmSettingsRail({ sections, activeId, onSelect }: CrmSettingsRailProps) {
  return (
    <nav
      aria-label="CRM settings sections"
      className="flex gap-1 overflow-x-auto rounded-2xl border border-border bg-card p-2 shadow-sm lg:flex-col lg:self-start"
    >
      {sections.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-current={id === activeId ? "page" : undefined}
          onClick={() => onSelect(id)}
          className={cn(
            "flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors",
            id === activeId ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </button>
      ))}
    </nav>
  );
}
