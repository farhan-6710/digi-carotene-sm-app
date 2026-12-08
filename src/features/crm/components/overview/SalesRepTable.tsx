import { Link } from "react-router";

import { ChartCard } from "@/features/analytics/components/ChartCard";
import {
  SALES_NUMBER_LINK_CLASS,
  SALES_OPEN_STAGES,
  SALES_TABLE_CLASS,
  SALES_TD_CLASS,
  SALES_TH_CLASS,
} from "@/features/analytics/constants/salesDashboard";
import type { SalesRepTableProps } from "@/features/analytics/types/salesComponents";
import { buildSalesLeadsLink } from "@/features/analytics/utils/salesLeadLinks";
import { cn } from "@/shared/lib/utils";

/** Work logged per owner in the period, plus their open leads and overdue follow-ups now. */
export function SalesRepTable({ metrics, scope, memberName }: SalesRepTableProps) {
  return (
    <ChartCard
      title="Rep activity"
      description="Calls, meetings, notes and follow-ups completed in the period; open book right now."
      isEmpty={metrics.reps.length === 0}
      emptyMessage="No sales owners yet."
    >
      <div className="overflow-x-auto">
        <table className={SALES_TABLE_CLASS}>
          <thead className="border-b border-border">
            <tr>
              {["Owner", "Calls", "Meetings", "Notes", "Follow-ups done", "Open leads", "Overdue"].map((label) => (
                <th key={label} className={SALES_TH_CLASS}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {metrics.reps.map((rep) => (
              <tr key={rep.ownerId}>
                <td className={cn(SALES_TD_CLASS, "font-medium")}>{memberName(rep.ownerId)}</td>
                <td className={SALES_TD_CLASS}>{rep.calls}</td>
                <td className={SALES_TD_CLASS}>{rep.meetings}</td>
                <td className={SALES_TD_CLASS}>{rep.notes}</td>
                <td className={SALES_TD_CLASS}>{rep.followUpsDone}</td>
                <td className={SALES_TD_CLASS}>
                  <Link
                    to={buildSalesLeadsLink(scope, { ownerId: rep.ownerId, stages: SALES_OPEN_STAGES })}
                    className={SALES_NUMBER_LINK_CLASS}
                  >
                    {rep.leadsOwned}
                  </Link>
                </td>
                <td className={cn(SALES_TD_CLASS, rep.overdue > 0 && "text-destructive")}>
                  <Link
                    to={buildSalesLeadsLink(scope, { ownerId: rep.ownerId, followUp: "overdue" })}
                    className={cn(SALES_NUMBER_LINK_CLASS, rep.overdue > 0 && "text-destructive")}
                  >
                    {rep.overdue}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ChartCard>
  );
}
