import { useId } from "react";
import { Link, useLocation } from "react-router";

import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { PUBLIC_NAV_LINKS } from "@/constants/site/nav";
import { cn } from "@/lib/utils";

// The links of the public website, in the header and in its menu on a phone
export function PublicHeaderLinks({ onClick }) {
  const { pathname, hash } = useLocation();
  const indicatorId = useId();

  return PUBLIC_NAV_LINKS.map(({ label, to }) => {
    const isOpen = to === `${pathname}${hash}`;
    return (
      <Link
        key={to}
        to={to}
        onClick={onClick}
        aria-current={isOpen ? "page" : undefined}
        className={cn(
          "relative isolate rounded-md px-3 py-3 font-medium transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary md:py-2",
          isOpen ? "text-secondary-foreground" : "text-muted-foreground",
        )}
      >
        {isOpen ? <SlidingTabIndicator id={indicatorId} className="bg-secondary" /> : null}
        {label}
      </Link>
    );
  });
}
