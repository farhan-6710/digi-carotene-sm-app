import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router";

import { cn } from "@/lib/utils";

// The parts of a page as links, with a line under the open one. Each part has its own address
export function PageTabs({ label, items, activeId }) {
  const navRef = useRef(null);

  // On a phone the open tab can be outside the row: bring it to the middle. The page itself does not scroll
  useLayoutEffect(() => {
    const nav = navRef.current;
    const tab = nav.querySelector("[aria-current=page]");
    if (tab) nav.scrollLeft = tab.offsetLeft - nav.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2;
  }, [activeId]);

  return (
    <nav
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
              "inline-flex h-12.5 shrink-0 md:h-11 items-center gap-1.5 border-b-2 px-3 pt-0.5 font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset",
              active
                ? "border-brand text-foreground"
                : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
            )}
          >
            {Icon ? <Icon className="size-4" aria-hidden="true" /> : null}
            {text}
          </Link>
        );
      })}
    </nav>
  );
}
