import { Link } from "react-router";

import { ButtonTooltip } from "@/components/shared/ButtonTooltip";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { useSignedInPerson } from "@/hooks/layout/useSignedInPerson";
import { cn } from "@/lib/utils";

// The signed-in person at the bottom of the sidebar, opens the account page. Collapsed, only the picture shows, in the same place
export function SidebarAccountLink({ accountPath, isCollapsed, onNavigate }) {
  const { name, email, role, picture } = useSignedInPerson();

  return (
    <div className="shrink-0 border-t p-3">
      <ButtonTooltip label={isCollapsed ? name : null} side="right">
        <Link
          to={accountPath}
          onClick={onNavigate}
          aria-label={`Account of ${name}`}
          className="flex items-center gap-3 rounded-md px-1.25 py-1.5 transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset"
        >
          <PersonAvatar name={name} src={picture} />
          <span className={cn("min-w-0 flex-1 transition-opacity duration-300", isCollapsed && "opacity-0")}>
            <span className="block truncate leading-tight font-semibold">{name}</span>
            <span className="block truncate text-xs text-muted-foreground">{email}</span>
            <span className="block truncate text-xs text-muted-foreground">{role}</span>
          </span>
        </Link>
      </ButtonTooltip>
    </div>
  );
}
