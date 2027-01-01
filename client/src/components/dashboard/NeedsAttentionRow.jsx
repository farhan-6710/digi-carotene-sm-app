import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";

import { Badge } from "@/components/reui/badge";
import { DASHBOARD_ICONS } from "@/constants/dashboard/dashboard";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/utils/shared/buttonVariants";

// One thing that waits for the person looking: what, for whom and since when. What is late has a red badge.
// action: where the row leads. The whole row is the link, and a phone shows only an arrow.
// children: buttons that solve it right here
export function NeedsAttentionRow({ kind, title, detail, since, isLate, to, action, children }) {
  const Icon = DASHBOARD_ICONS[kind];

  return (
    <li className="group relative flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 sm:flex-nowrap">
      <span className="flex size-9 shrink-0 items-center justify-center self-start rounded-md border bg-muted text-muted-foreground sm:self-center">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-x-3 gap-y-1.5 wrap-anywhere sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="font-semibold text-pretty">
            {to ? (
              <Link to={to} className={action ? "group-hover:underline after:absolute after:inset-0" : "hover:underline"}>
                {title}
              </Link>
            ) : (
              title
            )}
          </p>
          <p className="text-xs text-muted-foreground">
            {[detail, !isLate && since].filter(Boolean).join(" · ")}
          </p>
        </div>
        {isLate && since ? <Badge variant="destructive-light">{since}</Badge> : null}
      </div>
      {action ? (
        <span
          aria-hidden="true"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "font-normal group-hover:bg-accent max-sm:size-8 max-sm:px-0",
          )}
        >
          <span className="max-sm:hidden">{action}</span>
          <ArrowUpRight className="text-muted-foreground" />
        </span>
      ) : (
        <div className="flex w-full shrink-0 items-center gap-2 pl-12 sm:w-auto sm:pl-0">{children}</div>
      )}
    </li>
  );
}
