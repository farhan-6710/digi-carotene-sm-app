import { Link } from "react-router";

import { SALES_TONE_VALUE_CLASS as VALUE_CLASS } from "@/constants/crm/salesOverview";
import { cn } from "@/lib/utils";

// One number; links to the matching filtered leads list
export function SalesKpiTile({ label, value, hint, tone = "default", href }) {
  const body = (
    <>
      <span className="block text-xs font-medium sm:truncate text-muted-foreground">{label}</span>
      <span className={cn("mt-1 block text-xl font-semibold tabular-nums wrap-anywhere sm:text-2xl", VALUE_CLASS[tone])}>{value}</span>
      {hint ? <span className="mt-0.5 block text-xs text-pretty sm:truncate text-muted-foreground">{hint}</span> : null}
    </>
  );
  const className = "block min-w-0 bg-card px-3 py-3.5 sm:px-4";

  return href ? (
    <Link to={href} className={cn(className, "transition-colors hover:bg-muted")}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
