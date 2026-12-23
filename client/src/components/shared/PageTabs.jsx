import { useLayoutEffect, useRef } from "react";
import { m } from "framer-motion";
import { Link } from "react-router";

import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { cn } from "@/lib/utils";

// The parts of a page as links, with a line that slides under the open one. Each part has its own address.
// label: only once on a page, because the line belongs to it
export function PageTabs({ label, items, activeId }) {
  const navRef = useRef(null);

  // On a phone the open tab can be outside the row: bring it to the middle. The page itself does not scroll
  useLayoutEffect(() => {
    const nav = navRef.current;
    const tab = nav.querySelector("[aria-current=page]");
    if (tab) nav.scrollLeft = tab.offsetLeft - nav.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2;
  }, [activeId]);

  return (
    <m.nav
      layoutScroll
      ref={navRef}
      aria-label={label}
      className="flex overflow-x-auto overflow-y-hidden border-b border-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {items.map(({ id, label: text, to, icon: Icon }) => {
        const active = id === activeId;
        return (
          <Link
            key={id}
            to={to}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative isolate inline-flex h-12.5 shrink-0 items-center gap-1.5 px-3 font-medium md:h-11 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {active ? <SlidingTabIndicator id={label} radius={2} className="top-auto h-0.5 bg-brand" /> : null}
            {Icon ? <Icon className="size-4" aria-hidden="true" /> : null}
            {text}
          </Link>
        );
      })}
    </m.nav>
  );
}
