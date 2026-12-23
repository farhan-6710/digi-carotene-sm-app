import { Link } from "react-router";

import { DASHBOARD_ICONS } from "@/constants/dashboard/dashboard";
import { cn } from "@/lib/utils";

// One thing that waits for the person looking: what, for whom, since when, and the buttons that solve it (children)
export function NeedsYouRow({ kind, title, detail, since, isLate, to, children }) {
  const Icon = DASHBOARD_ICONS[kind];

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-3 px-4 py-3.5 sm:flex-nowrap sm:px-5">
      <span className="flex size-9 shrink-0 items-center justify-center self-start rounded-md bg-attention-soft text-attention-text">
        <Icon className="size-4.5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 basis-3/4 sm:basis-0">
        <p className="font-semibold text-pretty">
          {to ? (
            <Link to={to} className="hover:underline">
              {title}
            </Link>
          ) : (
            title
          )}
        </p>
        {detail ? <p className="mt-0.5 text-xs text-muted-foreground">{detail}</p> : null}
        <p className={cn("mt-0.5 text-xs", isLate ? "font-semibold text-destructive" : "text-muted-foreground")}>{since}</p>
      </div>
      <div className="flex w-full shrink-0 items-center gap-2 pl-12 sm:w-auto sm:pl-0">{children}</div>
    </li>
  );
}
