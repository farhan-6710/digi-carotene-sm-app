import { SalesKpiTile } from "@/features/analytics/components/sales/SalesKpiTile";
import type { SalesSectionProps } from "@/features/analytics/types/salesComponents";
import { buildSalesLeadsLink } from "@/features/analytics/utils/salesLeadLinks";

/** Open leads right now (not period-bound). Red when anything needs attention. */
export function SalesFollowUpHealth({ metrics, scope }: SalesSectionProps) {
  const { overdue, dueToday, noNextStep } = metrics.health;

  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold text-foreground">Follow-up health</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <SalesKpiTile
          label="Overdue"
          value={String(overdue)}
          hint="Open leads past their follow-up"
          tone={overdue > 0 ? "bad" : "good"}
          href={buildSalesLeadsLink(scope, { followUp: "overdue" })}
        />
        <SalesKpiTile
          label="Due today"
          value={String(dueToday)}
          hint="Still to do today (IST)"
          tone={dueToday > 0 ? "bad" : "good"}
          href={buildSalesLeadsLink(scope, { followUp: "today" })}
        />
        <SalesKpiTile
          label="No next step"
          value={String(noNextStep)}
          hint="Open leads without a follow-up (should be 0)"
          tone={noNextStep > 0 ? "bad" : "good"}
          href={buildSalesLeadsLink(scope, { followUp: "none" })}
        />
      </div>
    </section>
  );
}
