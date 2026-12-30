import { Link } from "react-router";

import { LEAD_STATUS_STAGES } from "@/constants/leads/leadStages";
import { ChartCard } from "@/components/shared/ChartCard";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  SALES_NUMBER_LINK_CLASS,
  SALES_TABLE_CLASS,
  SALES_TD_CLASS,
  SALES_TH_CLASS,
} from "@/constants/analytics-reports/sales-report/salesReport";
import { useTablePagination } from "@/hooks/shared/useTablePagination";
import { buildSalesLeadsLink } from "@/utils/analytics-reports/sales-report/salesLeadLinks";
import { cn } from "@/lib/utils";

// Work logged per owner in the period, plus their open leads and overdue follow-ups now
export function SalesRepTable({ metrics, scope, memberName }) {
  const { page, pageCount, setPage, start, end } = useTablePagination({
    total: metrics.reps.length,
    resetKey: JSON.stringify(scope),
  });

  return (
    <ChartCard
      title="Activity by owner"
      description="What each person did in this period. Open leads and late follow-ups are as of today."
      contentOf={page}
      isEmpty={metrics.reps.length === 0}
      emptyMessage="No sales owners yet."
    >
      <div className="overflow-x-auto">
        <table className={SALES_TABLE_CLASS}>
          <thead className="border-b border-border">
            <tr>
              {["Owner", "Calls", "Meetings", "Notes", "Follow-ups done", "Open leads", "Late follow-ups"].map((label) => (
                <th key={label} className={SALES_TH_CLASS}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {metrics.reps.slice(start, end).map((rep) => (
              <tr key={rep.ownerId}>
                <td className={cn(SALES_TD_CLASS, "font-medium")}>{memberName(rep.ownerId)}</td>
                <td className={SALES_TD_CLASS}>{rep.calls}</td>
                <td className={SALES_TD_CLASS}>{rep.meetings}</td>
                <td className={SALES_TD_CLASS}>{rep.notes}</td>
                <td className={SALES_TD_CLASS}>{rep.followUpsDone}</td>
                <td className={SALES_TD_CLASS}>
                  <Link
                    to={buildSalesLeadsLink(scope, { ownerId: rep.ownerId, stages: LEAD_STATUS_STAGES.active })}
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
      {pageCount > 1 ? (
        <div className="border-t pt-2.5">
          <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} />
        </div>
      ) : null}
    </ChartCard>
  );
}
