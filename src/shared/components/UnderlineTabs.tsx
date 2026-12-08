import { Link } from "react-router";

import { cn } from "@/shared/lib/utils";
import type { UnderlineTabsProps } from "@/shared/types/sharedComponents";

/** Slim section tabs with an underline on the active one (CRM workspace, Growth detail pages). */
export function UnderlineTabs({ label, items, activeId }: UnderlineTabsProps) {
  return (
    <nav
      aria-label={label}
      className="flex overflow-x-auto overflow-y-hidden border-b border-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {items.map(({ id, label: text, to, icon: Icon }) => {
        const active = id === activeId;
        return (
          <Link
            key={id}
            to={to}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-10 shrink-0 items-center gap-1.5 border-b-2 px-3 pt-0.5 text-sm font-medium transition-colors",
              active
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
            )}
          >
            {Icon ? <Icon className="size-4" aria-hidden="true" /> : null}
            {text}
          </Link>
        );
      })}
    </nav>
  );
}
