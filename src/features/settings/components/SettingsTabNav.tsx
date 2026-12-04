import type { SettingsTabNavProps } from "@/features/settings/types/components";
import { cn } from "@/shared/lib/utils";

export function SettingsTabNav({ tabs, activeTab, onTabChange }: SettingsTabNavProps) {
  if (tabs.length < 2) return null;

  return (
    <div role="tablist" className="flex flex-wrap items-center gap-2 sm:gap-3">
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              "min-h-9 cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors sm:text-sm",
              isActive
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
