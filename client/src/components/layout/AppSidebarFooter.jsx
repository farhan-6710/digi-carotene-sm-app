import { Link } from "react-router";

import { ButtonTooltip } from "@/components/shared/ButtonTooltip";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { useSignedInPerson } from "@/hooks/layout/useSignedInPerson";
import { cn } from "@/lib/utils";

// The signed-in person at the bottom of the sidebar, opens the account page. Collapsed, only the picture shows, in the same place
export function AppSidebarFooter({ accountPath, isCollapsed, onNavigate }) {
  const { name, email, picture } = useSignedInPerson();

  return (
    <div className="shrink-0 border-t p-3">
      <ButtonTooltip label={isCollapsed ? name : null} side="right">
        <Link
          to={accountPath}
          onClick={onNavigate}
          aria-label={`Account of ${name}`}
          className="flex items-center gap-2.5 rounded-md px-1.25 py-1 transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
        >
          <PersonAvatar name={name} src={picture} className="size-7" />
          <span className={cn("min-w-0 flex-1 transition-opacity duration-300", isCollapsed && "opacity-0")}>
            <span className="block truncate leading-tight font-medium">{name}</span>
            <span className="block truncate text-xs text-muted-foreground">{email}</span>
          </span>
        </Link>
      </ButtonTooltip>
    </div>
  );
}
