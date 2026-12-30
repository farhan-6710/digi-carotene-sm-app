import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Link } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { buildSalesLeadsLink } from "@/utils/analytics-reports/sales-report/salesLeadLinks";

// Follow-up health right now (not period-bound), as one actionable line instead of three cards
export function SalesAttentionBanner({ metrics, scope }) {
  const { overdue, dueToday, noNextStep } = metrics.health;
  const items = [
    { label: "late", count: overdue, href: buildSalesLeadsLink(scope, { followUp: "overdue" }) },
    { label: "due today", count: dueToday, href: buildSalesLeadsLink(scope, { followUp: "today" }) },
    { label: "with no next step", count: noNextStep, href: buildSalesLeadsLink(scope, { followUp: "none" }) },
  ].filter((item) => item.count > 0);

  if (items.length === 0) {
    return (
      <FadeIn className="flex items-center gap-2.5 raised-card px-4 py-3 sm:px-5">
        <CheckCircle2 className="size-4 shrink-0 text-status-done" aria-hidden="true" />
        <span>Follow-ups are on track. Every open lead has a next step.</span>
      </FadeIn>
    );
  }
  return (
    <FadeIn className="flex flex-wrap items-center gap-x-3 gap-y-2 raised-card px-4 py-3 sm:px-5">
      <span className="flex items-center gap-2 font-medium text-foreground">
        <AlertTriangle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
        Needs attention now
      </span>
      {items.map((item) => (
        <Link
          key={item.label}
          to={item.href}
          className="rounded-full border bg-background px-3 py-1 text-xs font-medium hover:border-primary"
        >
          <span className="font-semibold text-destructive tabular-nums">{item.count}</span> {item.label}
        </Link>
      ))}
    </FadeIn>
  );
}
