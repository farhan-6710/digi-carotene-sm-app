import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";

import { Badge } from "@/components/reui/badge";
import { DASHBOARD_ICONS, DASHBOARD_TINTS } from "@/constants/dashboard/dashboard";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/utils/shared/buttonVariants";
import { daysFromToday } from "@/utils/shared/dayText";

// One thing that waits for the person looking: what, for whom and since when. What is overdue has a red badge, what is
// for today an amber one. day: such as "2026-12-23", if it has one.
// action: where the row leads. The whole row is the link, and a phone shows only an arrow. A click on the arrow's button
// goes through it to the link below.
// children: buttons that solve it right here
export function NeedsAttentionRow({ kind, title, detail, since, day, isLate, to, action, children }) {
  const Icon = DASHBOARD_ICONS[kind];
  const isToday = Boolean(day) && daysFromToday(day) === 0;
  const hasBadge = Boolean(since) && (isLate || isToday);

  return (
    <li className="group relative flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 sm:flex-nowrap">
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center self-start rounded-md sm:self-center",
          DASHBOARD_TINTS[kind],
        )}
      >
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
            {[detail, !hasBadge && since].filter(Boolean).join(" · ")}
          </p>
        </div>
        {hasBadge ? <Badge variant={isLate ? "destructive-light" : "warning-light"}>{since}</Badge> : null}
      </div>
      {action ? (
        <span
          aria-hidden="true"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "pointer-events-none font-normal group-hover:bg-accent max-sm:size-8 max-sm:px-0",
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
