import { Link } from "react-router";

import { BRAND } from "@/constants/shared/brand";
import { useOrganisation } from "@/hooks/organisation/useOrganisation";
import { cn } from "@/lib/utils";
import { getSidebarSmallText } from "@/utils/layout/sidebarSmallText";

const [FIRST_WORD, SECOND_WORD] = BRAND.name.split(" ");

// The logo at the top of the sidebar: the symbol of Digi Carotene, and next to it its name with the organisation under it,
// always in the middle. Collapsed, the text closes and the symbol stays in the middle. On a phone there is room for the
// close button
export function AppSidebarHeader({ homePath, portalName, isCollapsed, onNavigate }) {
  const { organisation_name } = useOrganisation();
  const smallText = getSidebarSmallText(organisation_name, portalName);

  return (
    <Link
      to={homePath}
      onClick={onNavigate}
      aria-label={`${BRAND.name} ${smallText}, start page`}
      className="flex h-16 shrink-0 items-center justify-center border-b px-3 outline-none max-md:px-12 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
    >
      <img src={BRAND.logo.mark} alt="" className="h-8 w-auto max-w-none shrink-0" />
      <span
        className={cn(
          "grid min-w-0 transition-[grid-template-columns,opacity] duration-500 ease-smooth",
          isCollapsed ? "grid-cols-[0fr] opacity-0" : "grid-cols-[1fr]",
        )}
      >
        <span className="flex min-w-0 flex-col overflow-hidden whitespace-nowrap">
          <span className="pl-2.5 font-logo text-lg leading-tight font-bold">
            <span className="text-primary">{FIRST_WORD}</span> <span className="text-attention">{SECOND_WORD}</span>
          </span>
          <span title={smallText} className="truncate pl-2.5 text-xs leading-tight text-muted-foreground">
            {smallText}
          </span>
        </span>
      </span>
    </Link>
  );
}
