import { Link } from "react-router";

import { cn } from "@/shared/lib/utils";
import type { StatCardShellProps } from "@/shared/types/statsCards";

/** One cell of the stats strip; links get a light hover and a primary ring. */
export function StatCardShell({ href, children }: StatCardShellProps) {
  const className = "group relative block h-full min-w-0 bg-card px-4 py-3.5 sm:px-5 sm:last:odd:col-span-2 lg:last:odd:col-span-1";

  if (href) {
    return (
      <Link to={href} className={cn(className, "transition-shadow hover:ring-1 hover:ring-primary hover:ring-inset")}>
        {children}
      </Link>
    );
  }

  return <div className={className}>{children}</div>;
}
