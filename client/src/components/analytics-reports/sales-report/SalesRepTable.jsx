import { Link } from "react-router";

import { SalesTableCard } from "@/components/analytics-reports/sales-report/SalesTableCard";
import { SALES_NUMBER_LINK_CLASS, SALES_TD_CLASS } from "@/constants/analytics-reports/sales-report/salesReport";
import { LEAD_STATUS_STAGES } from "@/constants/leads/leadStages";
import { cn } from "@/lib/utils";
import { buildSalesLeadsLink } from "@/utils/analytics-reports/sales-report/salesLeadLinks";

const COLUMNS = ["Owner", "Calls", "Meetings", "Notes", "Follow-ups done", "Open leads", "Late follow-ups"];

// Work logged per owner in the period, plus their open leads and overdue follow-ups now
export function SalesRepTable({ metrics, scope, memberName }) {
  const repRow = (rep) => {
    const lateClass = rep.overdue > 0 && "text-destructive";
    const openLink = buildSalesLeadsLink(scope, { ownerId: rep.ownerId, stages: LEAD_STATUS_STAGES.active });
    const lateLink = buildSalesLeadsLink(scope, { ownerId: rep.ownerId, followUp: "overdue" });
    return (
      <tr key={rep.ownerId}>
        <td className={cn(SALES_TD_CLASS, "font-semibold")}>{memberName(rep.ownerId)}</td>
        <td className={SALES_TD_CLASS}>{rep.calls}</td>
        <td className={SALES_TD_CLASS}>{rep.meetings}</td>
        <td className={SALES_TD_CLASS}>{rep.notes}</td>
        <td className={SALES_TD_CLASS}>{rep.followUpsDone}</td>
        <td className={SALES_TD_CLASS}>
          <Link to={openLink} className={SALES_NUMBER_LINK_CLASS}>{rep.leadsOwned}</Link>
        </td>
        <td className={cn(SALES_TD_CLASS, lateClass)}>
          <Link to={lateLink} className={cn(SALES_NUMBER_LINK_CLASS, lateClass)}>{rep.overdue}</Link>
        </td>
      </tr>
    );
  };

  return (
    <SalesTableCard
      title="Activity by owner"
      description="What each person did in this period. Open leads and late follow-ups are as of today."
      emptyMessage="No sales owners yet."
      columns={COLUMNS}
      rows={metrics.reps}
      renderRow={repRow}
      scope={scope}
    />
  );
}
