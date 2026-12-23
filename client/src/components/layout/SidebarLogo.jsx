import { Link } from "react-router";

import { BRAND } from "@/constants/shared/brand";
import { cn } from "@/lib/utils";

// Both logos lie on top of each other, so that one fades into the other
const LOGO_CLASS = "absolute inset-y-0 left-4 flex flex-col justify-center transition-opacity duration-300";

// The logo at the top of the sidebar, with the name of the portal below it. Collapsed, only the symbol
export function SidebarLogo({ homePath, portalLabel, isCollapsed, onNavigate }) {
  return (
    <Link
      to={homePath}
      onClick={onNavigate}
      className="relative block h-16 shrink-0 border-b outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset"
    >
      <span className={cn(LOGO_CLASS, "gap-1", isCollapsed && "opacity-0")}>
        <img src={BRAND.logo.horizontal} alt={BRAND.name} className="h-7 w-auto max-w-none self-start" />
        <span className="text-xs leading-none whitespace-nowrap text-muted-foreground">{portalLabel}</span>
      </span>
      <span className={cn(LOGO_CLASS, !isCollapsed && "opacity-0")}>
        <img src={BRAND.logo.mark} alt="" className="h-7 w-auto max-w-none self-start" />
      </span>
    </Link>
  );
}
