import { Link } from "react-router";

import { SidebarBadge } from "@/components/layout/SidebarBadge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

// One link of the sidebar with its icon and number. Collapsed, the name shows next to it on hover
export function SidebarLink({ link, isOpen, isCollapsed, onNavigate }) {
  const { label, to, Icon, badge } = link;
  const content = (
    <Link
      to={to}
      onClick={onNavigate}
      aria-current={isOpen ? "page" : undefined}
      className={cn(
        "group relative flex h-12.5 items-center gap-3 rounded-md px-3 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset md:h-9.5",
        isOpen ? "bg-secondary font-semibold text-secondary-foreground" : "hover:bg-muted",
      )}
    >
      <Icon className={cn("size-4.5 shrink-0", !isOpen && "text-muted-foreground")} aria-hidden="true" />
      <span
        className={cn(
          "min-w-0 flex-1 overflow-hidden whitespace-nowrap transition-opacity duration-300",
          isCollapsed && "opacity-0",
        )}
      >
        {label}
      </span>
      <SidebarBadge count={badge} isCollapsed={isCollapsed} />
    </Link>
  );
  if (!isCollapsed) return content;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{content}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={10}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
