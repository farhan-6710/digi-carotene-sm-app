import { Link } from "react-router";

import { BRAND } from "@/constants/shared/brand";
import { cn } from "@/lib/utils";

const [FIRST_WORD, SECOND_WORD] = BRAND.name.split(" ");

// The logo at the top of the sidebar: the symbol, and next to it the name with the portal under it, always in the middle.
// Collapsed, the text closes and the symbol stays in the middle
export function SidebarLogo({ homePath, portalName, isCollapsed, onNavigate }) {
  return (
    <Link
      to={homePath}
      onClick={onNavigate}
      aria-label={`${BRAND.name} ${portalName}, start page`}
      className="flex h-16 shrink-0 items-center justify-center border-b outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset"
    >
      <img src={BRAND.logo.mark} alt="" className="h-8 w-auto max-w-none shrink-0" />
      <span
        className={cn(
          "grid transition-[grid-template-columns,opacity] duration-500 ease-smooth",
          isCollapsed ? "grid-cols-[0fr] opacity-0" : "grid-cols-[1fr]",
        )}
      >
        <span className="flex min-w-0 flex-col gap-1 overflow-hidden whitespace-nowrap">
          <span className="pl-2.5 font-logo text-lg leading-tight font-bold">
            <span className="text-brand">{FIRST_WORD}</span> <span className="text-attention">{SECOND_WORD}</span>
          </span>
          <span className="pl-2.5 text-xs leading-tight text-muted-foreground">{portalName}</span>
        </span>
      </span>
    </Link>
  );
}
