import { Link } from "react-router";

import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { cn } from "@/lib/utils";

// Tabs with more letters than this have to be small on a small phone
const MOST_LETTERS = 30;

// The parts of a page as links, with a line that slides under the open one. Each part has its own address.
// On a small phone long rows of tabs are smaller and closer together, so all of them are visible.
// phoneLabel: a shorter name for a phone, where the whole one would need a second line
// label: only once on a page, because the line belongs to it
export function PageTabs({ label, items, activeId }) {
  const isLong = items.map((item) => item.label).join("").length > MOST_LETTERS;

  return (
    <nav aria-label={label} className={cn("flex flex-wrap border-b border-border", isLong && "max-sm:justify-between")}>
      {items.map(({ id, label: text, phoneLabel, to, icon: Icon }) => {
        const active = id === activeId;
        return (
          <Link
            key={id}
            to={to}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative isolate inline-flex h-12.5 shrink-0 items-center gap-1.5 font-medium sm:px-3 transition-colors md:h-10 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset",
              isLong ? "px-1 max-[374px]:px-0.75 max-[374px]:text-[13px] min-[400px]:px-2" : "px-2.5",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {active ? <SlidingTabIndicator id={label} radius={2} className="top-auto h-0.5 bg-primary" /> : null}
            {Icon ? <Icon className="size-4" aria-hidden="true" /> : null}
            {phoneLabel ? <span className="sm:hidden">{phoneLabel}</span> : null}
            <span className={phoneLabel && "max-sm:hidden"}>{text}</span>
          </Link>
        );
      })}
    </nav>
  );
}
