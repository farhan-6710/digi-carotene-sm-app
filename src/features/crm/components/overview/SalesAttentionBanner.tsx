import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Link } from "react-router";

import type { SalesSectionProps } from "@/features/crm/types/salesComponents";
import { buildSalesLeadsLink } from "@/features/crm/utils/salesLeadLinks";

/** Follow-up health right now (not period-bound), as one actionable line instead of three cards. */
export function SalesAttentionBanner({ metrics, scope }: SalesSectionProps) {
  const { overdue, dueToday, noNextStep } = metrics.health;
  const items = [
    { label: "overdue", count: overdue, href: buildSalesLeadsLink(scope, { followUp: "overdue" }) },
    { label: "due today", count: dueToday, href: buildSalesLeadsLink(scope, { followUp: "today" }) },
    { label: "with no next step", count: noNextStep, href: buildSalesLeadsLink(scope, { followUp: "none" }) },
  ].filter((item) => item.count > 0);

  if (items.length === 0) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-3 text-sm">
        <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        <span>Follow-ups are on track. Every open lead has a next step.</span>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm">
      <span className="flex items-center gap-2 font-medium text-foreground">
        <AlertTriangle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
        Needs attention now
      </span>
      {items.map((item) => (
        <Link
          key={item.label}
          to={item.href}
          className="rounded-full border border-destructive/30 bg-card px-3 py-1 text-xs font-medium hover:border-destructive/60"
        >
          <span className="font-semibold text-destructive tabular-nums">{item.count}</span> {item.label}
        </Link>
      ))}
    </div>
  );
}
