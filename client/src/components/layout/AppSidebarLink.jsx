import { Link } from "react-router";

import { AppSidebarBadge } from "@/components/layout/AppSidebarBadge";
import { ButtonTooltip } from "@/components/shared/ButtonTooltip";
import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { cn } from "@/lib/utils";

// One link of the sidebar with its icon and number. indicatorId: the same for all links. Collapsed, the name shows next to it on hover
export function AppSidebarLink({ link, indicatorId, isOpen, isCollapsed, onNavigate }) {
  const { label, to, Icon, badge } = link;

  return (
    <ButtonTooltip label={isCollapsed ? label : null} side="right">
      <Link
        to={to}
        onClick={onNavigate}
        aria-current={isOpen ? "page" : undefined}
        className={cn(
          "group relative isolate flex h-12.5 items-center gap-3 rounded-md px-3 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card md:h-9.5",
          isOpen ? "font-semibold text-primary-foreground" : "hover:bg-accent",
        )}
      >
        {isOpen ? <SlidingTabIndicator id={indicatorId} className="raised-primary" /> : null}
        <Icon className={cn("size-4.5 shrink-0", !isOpen && "text-muted-foreground")} aria-hidden="true" />
        <span
          className={cn(
            "min-w-0 flex-1 overflow-hidden whitespace-nowrap transition-opacity duration-300",
            isCollapsed && "opacity-0",
          )}
        >
          {label}
        </span>
        <AppSidebarBadge count={badge} isCollapsed={isCollapsed} />
      </Link>
    </ButtonTooltip>
  );
}
