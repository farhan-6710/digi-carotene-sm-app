import { NavLink } from "react-router";

import { CRM_TABS } from "@/features/crm/constants/navigation";
import { cn } from "@/shared/lib/utils";

/** Pill tab bar shown under the header on every CRM tab. */
export function CrmTabsNav() {
  return (
    <nav aria-label="CRM sections" className="flex gap-2 overflow-x-auto pb-1">
      {CRM_TABS.map(({ label, to, Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            cn(
              "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
              isActive
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )
          }
        >
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
