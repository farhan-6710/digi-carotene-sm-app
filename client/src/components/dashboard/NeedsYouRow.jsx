import { ChevronRight } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { DASHBOARD_ICONS } from "@/constants/dashboard/dashboard";
import { cn } from "@/lib/utils";

// One thing that waits for the person looking: what, for whom and since when. Its icon is red when it is late, else orange.
// action: the text of the button that opens it. On a phone the whole row opens it instead.
// children: buttons that solve it right here
export function NeedsYouRow({ kind, title, detail, since, isLate, to, action, children }) {
  const Icon = DASHBOARD_ICONS[kind];

  return (
    <li className="relative flex flex-wrap items-center gap-x-3 gap-y-2.5 py-3 sm:flex-nowrap">
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg",
          isLate ? "bg-destructive/10 text-destructive" : "bg-attention-soft text-attention-text",
        )}
      >
        <Icon className="size-4.5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-pretty">
          {to ? (
            <Link to={to} className={cn("hover:underline", action && "max-sm:after:absolute max-sm:after:inset-0")}>
              {title}
            </Link>
          ) : (
            title
          )}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {detail}
          {detail && since ? " · " : null}
          <span className={cn(isLate && "font-semibold text-destructive")}>{since}</span>
        </p>
      </div>
      {action ? (
        <>
          <ChevronRight className="size-4 shrink-0 text-muted-foreground sm:hidden" aria-hidden="true" />
          <Button asChild variant="outline" size="sm" className="max-sm:hidden">
            <Link to={to} aria-label={`${action}: ${title}`}>
              {action}
            </Link>
          </Button>
        </>
      ) : (
        <div className="flex w-full shrink-0 items-center gap-2 pl-12 sm:w-auto sm:pl-0">{children}</div>
      )}
    </li>
  );
}
