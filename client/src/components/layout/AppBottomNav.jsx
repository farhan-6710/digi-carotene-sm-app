import { useId } from "react";
import { Menu, Plus } from "lucide-react";
import { Link, useLocation } from "react-router";

import { NewMenu } from "@/components/layout/NewMenu";
import { AppSidebarBadge } from "@/components/layout/AppSidebarBadge";
import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { cn } from "@/lib/utils";
import { isLinkOpen } from "@/utils/layout/sidebarLinks";

const ITEM_CLASS =
  "relative isolate flex h-14 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset";

// How far the circle of New stands above the bar, in px (-top-8)
const CIRCLE_ABOVE_BAR = 32;

// The bar at the bottom of a phone: the most used pages, New in the middle, and Menu with all links.
// It takes its own space below the page. Only the circle of New stands half above it
export function AppBottomNav({ links, hasNewMenu, onOpenMenu }) {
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
        {isOpen ? <SlidingTabIndicator id={indicatorId} className="inset-x-4 bottom-auto h-0.5 bg-primary" /> : null}
        <link.Icon className="size-5" aria-hidden="true" />
        <span className="max-w-full truncate px-0.5">{link.label}</span>
        <span className="absolute top-1 left-1/2 ml-1.5">
          <AppSidebarBadge count={link.badge} />
        </span>
      </Link>
    );
  };

  return (
    <nav aria-label="Main pages" className="relative z-10 flex shrink-0 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
      {links.slice(0, linksBeforeNew).map(showLink)}
      {hasNewMenu ? (
        // The menu opens above the circle: under the finger, the same tap would choose its last line
        <NewMenu align="center" sideOffset={CIRCLE_ABOVE_BAR + 8}>
          <button type="button" className={cn(ITEM_CLASS, "group justify-end pb-1.5 text-foreground focus-visible:ring-0")}>
            {/* The edge in the colour of the page cuts the circle out of the bar */}
            <span className="absolute -top-8 left-1/2 -translate-x-1/2 rounded-full bg-background p-1 ring-primary group-focus-visible:ring-2">
              <span className="grid size-14 place-items-center rounded-full raised-button text-accent-foreground [--face:var(--accent)]">
                <Plus className="size-6" aria-hidden="true" />
              </span>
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
