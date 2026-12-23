import { SidebarBadge } from "@/components/layout/SidebarBadge";
import { TransitionLink } from "@/components/layout/TransitionLink";
import { sidebarIcons } from "@/constants/layout/sidebarIcons";
import { navLinkClass } from "@/utils/layout/sidebarLinkStyles";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// One link of the sidebar with its icon and number
export function SidebarLink({
  item,
  isActive,
  collapsed,
  onNavigate,
}) {
  const Icon = sidebarIcons[item.icon];
  const navLinkEl = (
    <TransitionLink
      to={item.to}
      onClick={onNavigate}
      className={navLinkClass(isActive, collapsed)}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {collapsed ? (
        <span className="sr-only">{item.label}</span>
      ) : (
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
      )}
      <SidebarBadge count={item.badge} collapsed={collapsed} />
    </TransitionLink>
  );

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="w-full">{navLinkEl}</div>
        </TooltipTrigger>
        <TooltipContent side="right" sideOffset={10}>
          <p className="font-medium">{item.label}</p>
        </TooltipContent>
      </Tooltip>
    );
  }

  return navLinkEl;
}
