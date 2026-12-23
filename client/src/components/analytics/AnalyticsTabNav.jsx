import { cn } from "@/lib/utils";

// The buttons to switch between the parts of the analytics page
export function AnalyticsTabNav({ tabs, activeTab, onTabChange }) {
  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={cn(
              "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors sm:text-sm",
              isActive
                ? "border-primary bg-secondary text-secondary-foreground"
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
