import { Link } from "react-router";

import { SALES_TONE_VALUE_CLASS as VALUE_CLASS } from "@/features/crm/constants/salesDashboard";
import type { SalesKpiTileProps } from "@/features/crm/types/salesComponents";
import { STRIP_CELL_HOVER_CLASS } from "@/shared/constants/statStrip";
import { cn } from "@/shared/lib/utils";

/** One KPI cell of the strip; links to the matching filtered leads list. */
export function SalesKpiTile({ label, value, hint, tone = "default", href }: SalesKpiTileProps) {
  const body = (
    <>
      <span className="block truncate text-xs font-medium text-muted-foreground">{label}</span>
      <span className={cn("mt-1 block text-2xl font-semibold tracking-tight tabular-nums", VALUE_CLASS[tone])}>{value}</span>
      {hint ? <span className="mt-0.5 block truncate text-xs text-muted-foreground">{hint}</span> : null}
    </>
  );
  const className = "block min-w-0 bg-card px-4 py-3.5";

  return href ? (
    <Link to={href} className={cn(className, STRIP_CELL_HOVER_CLASS)}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
