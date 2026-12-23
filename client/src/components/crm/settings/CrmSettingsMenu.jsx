import { cn } from "@/lib/utils";

// The list of sections: on the left on desktop, a scrolling row on small screens
export function CrmSettingsMenu({ sections, activeId, onSelect }) {
  return (
    <nav
      aria-label="CRM settings sections"
      className="flex gap-1 overflow-x-auto rounded-2xl border border-border bg-card p-2 lg:flex-col lg:self-start"
    >
      {sections.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-current={id === activeId ? "page" : undefined}
          onClick={() => onSelect(id)}
          className={cn(
            "flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors",
            id === activeId ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </button>
      ))}
    </nav>
  );
}
