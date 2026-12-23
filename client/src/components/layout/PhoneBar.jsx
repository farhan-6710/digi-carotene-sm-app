import { useId } from "react";
import { Menu, Plus } from "lucide-react";
import { Link, useLocation } from "react-router";

import { NewMenu } from "@/components/layout/NewMenu";
import { SidebarBadge } from "@/components/layout/SidebarBadge";
import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { cn } from "@/lib/utils";
import { isLinkOpen } from "@/utils/layout/openLink";

const ITEM_CLASS =
  "relative isolate flex h-14 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset";

// The bar at the bottom of a phone: the most used pages, New in the middle, and Menu with all links.
// It takes its own space below the page, so nothing hides behind it
export function PhoneBar({ links, hasNewMenu, onOpenMenu }) {
  const { pathname } = useLocation();
  const indicatorId = useId();
  const linksBeforeNew = hasNewMenu ? 2 : links.length;

  const showLink = (link) => {
    const isOpen = isLinkOpen(link, pathname);
    return (
      <Link
        key={link.to}
        to={link.to}
        aria-current={isOpen ? "page" : undefined}
        className={cn(ITEM_CLASS, isOpen ? "font-semibold text-primary" : "text-muted-foreground")}
      >
        {isOpen ? <SlidingTabIndicator id={indicatorId} className="inset-x-4 bottom-auto h-0.5 bg-brand" /> : null}
        <link.Icon className="size-5" aria-hidden="true" />
        <span className="max-w-full truncate px-0.5">{link.label}</span>
        <span className="absolute top-1 left-1/2 ml-1.5">
          <SidebarBadge count={link.badge} />
        </span>
      </Link>
    );
  };

  return (
    <nav aria-label="Main pages" className="flex shrink-0 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
      {links.slice(0, linksBeforeNew).map(showLink)}
      {hasNewMenu ? (
        <NewMenu align="center">
          <button type="button" className={cn(ITEM_CLASS, "text-foreground")}>
            <span className="grid h-5 w-9 place-items-center rounded-md raised-button [--face:var(--accent)] text-accent-foreground">
              <Plus className="size-4" aria-hidden="true" />
            </span>
            New
          </button>
        </NewMenu>
      ) : null}
      {links.slice(linksBeforeNew).map(showLink)}
      <button type="button" onClick={onOpenMenu} className={cn(ITEM_CLASS, "text-muted-foreground")}>
        <Menu className="size-5" aria-hidden="true" />
        Menu
      </button>
    </nav>
  );
}
