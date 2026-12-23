import { Link } from "react-router";

import { BRAND } from "@/constants/shared/brand";

// The logo at the top of the sidebar, with the name of the portal below it. Collapsed, only the symbol
export function SidebarLogo({ homePath, portalLabel, isCollapsed, onNavigate }) {
  return (
    <Link
      to={homePath}
      onClick={onNavigate}
      className="flex h-16 shrink-0 flex-col justify-center gap-1 border-b px-5 outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset"
    >
      {isCollapsed ? (
        <img src={BRAND.logo.mark} alt={BRAND.name} className="mx-auto h-8 w-auto max-w-none" />
      ) : (
        <>
          <img src={BRAND.logo.horizontal} alt={BRAND.name} className="h-7 w-auto self-start" />
          <span className="text-xs leading-none text-muted-foreground">{portalLabel}</span>
        </>
      )}
    </Link>
  );
}
