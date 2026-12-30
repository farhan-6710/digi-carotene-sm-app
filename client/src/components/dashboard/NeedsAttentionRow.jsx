import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";

import { DASHBOARD_ICONS } from "@/constants/dashboard/dashboard";
import { cn } from "@/lib/utils";

// One thing that waits for the person looking: what, for whom and since when. Since when is red when it is late.
// action: where the row leads, with an arrow. The whole row is the link, and a phone shows only the arrow.
// children: buttons that solve it right here
export function NeedsAttentionRow({ kind, title, detail, since, isLate, to, action, children }) {
  const Icon = DASHBOARD_ICONS[kind];

  return (
    <li className="group relative flex flex-wrap items-center gap-x-3 gap-y-2.5 py-3 sm:flex-nowrap">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background text-primary">
        <Icon className="size-4.5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 wrap-anywhere">
        <p className="font-semibold text-pretty">
          {to ? (
            <Link to={to} className={action ? "after:absolute after:inset-0" : "hover:underline"}>
              {title}
            </Link>
          ) : (
            title
          )}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {detail}
          {detail && since ? "\u00a0· " : null}
          <span className={cn("inline-block", isLate && "font-semibold text-destructive")}>{since}</span>
        </p>
      </div>
      {action ? (
        <span aria-hidden="true" className="flex shrink-0 items-center gap-1 text-sm text-primary group-hover:underline">
          <span className="max-sm:hidden">{action}</span>
          <ArrowUpRight className="size-4" />
        </span>
      ) : (
        <div className="flex w-full shrink-0 items-center gap-2 pl-12 sm:w-auto sm:pl-0">{children}</div>
      )}
    </li>
  );
}
