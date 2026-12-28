import { Link } from "react-router";

import { OrganisationLogo } from "@/components/organisation/OrganisationLogo";
import { OrganisationName } from "@/components/organisation/OrganisationName";
import { useOrganisation } from "@/hooks/organisation/useOrganisation";
import { cn } from "@/lib/utils";

// The logo at the top of the sidebar: the one of the organisation, and next to it its name with the portal under it, always
// in the middle. Collapsed, the text closes and the logo stays in the middle. On a phone there is room for the close button
export function SidebarLogo({ homePath, portalName, isCollapsed, onNavigate }) {
  const organisation = useOrganisation();

  return (
    <Link
      to={homePath}
      onClick={onNavigate}
      aria-label={`${organisation.organisation_name} ${portalName}, start page`}
      className="flex h-16 shrink-0 items-center justify-center border-b px-3 outline-none max-md:px-12 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
    >
      <OrganisationLogo organisation={organisation} />
      <span
        className={cn(
          "grid min-w-0 transition-[grid-template-columns,opacity] duration-500 ease-smooth",
          isCollapsed ? "grid-cols-[0fr] opacity-0" : "grid-cols-[1fr]",
        )}
      >
        <span className="flex min-w-0 flex-col overflow-hidden whitespace-nowrap *:pl-2.5">
          <OrganisationName name={organisation.organisation_name} />
          <span className="text-xs leading-tight text-muted-foreground">{portalName}</span>
        </span>
      </span>
    </Link>
  );
}
