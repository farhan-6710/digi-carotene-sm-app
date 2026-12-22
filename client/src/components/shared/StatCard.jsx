import { Link } from "react-router";

import { STAT_CARD_HOVER_CLASS } from "@/constants/shared/statCard";
import { cn } from "@/lib/utils";

/** One cell of the stats card; links get an inset primary outline on hover. */
export function StatCard({ href, children }) {
  const className = "group relative block h-full min-w-0 bg-card px-4 py-3.5 sm:px-5 sm:last:odd:col-span-2 lg:last:odd:col-span-1";

  if (href) {
    return (
      <Link to={href} className={cn(className, STAT_CARD_HOVER_CLASS)}>
        {children}
      </Link>
    );
  }

  return <div className={className}>{children}</div>;
}
