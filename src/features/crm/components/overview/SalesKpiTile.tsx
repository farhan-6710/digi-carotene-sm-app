import { Link } from "react-router";

import {
  SALES_TONE_CARD_CLASS as TONE_CLASS,
  SALES_TONE_VALUE_CLASS as VALUE_CLASS,
} from "@/features/analytics/constants/salesDashboard";
import type { SalesKpiTileProps } from "@/features/analytics/types/salesComponents";
import { cn } from "@/shared/lib/utils";

/** One KPI number; links to the matching filtered leads list. */
export function SalesKpiTile({ label, value, hint, tone = "default", href }: SalesKpiTileProps) {
  const body = (
    <>
      <span className="block truncate text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {label}
      </span>
      <span className={cn("mt-2 block text-2xl font-semibold tracking-tight sm:text-3xl", VALUE_CLASS[tone])}>
        {value}
      </span>
      {hint ? <span className="mt-1 block truncate text-xs text-muted-foreground">{hint}</span> : null}
    </>
  );
  const className = cn("block min-h-[112px] rounded-2xl border bg-card p-5 shadow-xs transition", TONE_CLASS[tone]);

  return href ? (
    <Link to={href} className={cn(className, "hover:border-primary/60 hover:shadow-sm")}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
