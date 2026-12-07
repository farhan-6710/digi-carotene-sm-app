import { ShellNavBadge } from "@/shared/components/ShellNavBadge";
import { TransitionLink } from "@/shared/components/TransitionLink";
import { shellNavIcons } from "@/shared/constants/shellNavIcons";
import type { ShellNavLinkProps } from "@/shared/types/shell";
import { navLinkClass } from "@/shared/utils/shellNavStyles";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/tooltip";

export function ShellNavLink({
  item,
  isActive,
  collapsed,
  onNavigate,
}: ShellNavLinkProps) {
  const Icon = shellNavIcons[item.icon];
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
      <ShellNavBadge count={item.badge} collapsed={collapsed} />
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
