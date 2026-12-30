import { Link } from "react-router";

import { SalesTableCard } from "@/components/analytics-reports/sales-report/SalesTableCard";
import { Progress } from "@/components/ui/progress";
import { SALES_NUMBER_LINK_CLASS, SALES_TD_CLASS } from "@/constants/analytics-reports/sales-report/salesReport";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { formatPercent } from "@/utils/analytics-reports/sales-report/salesFormats";
import { buildSalesLeadsLink } from "@/utils/analytics-reports/sales-report/salesLeadLinks";
import { formatDealTotals } from "@/utils/leads/leadFormats";

const COLUMNS = ["Source", "Leads", "Qualified", "Won", "Win rate", "Won value"];

// Per source, for leads created in the period — which sources produce clients
export function SalesSourceTable({ metrics, scope }) {
  const { picklistLabel } = useCrmSettings();

  const sourceRow = ({ source, leads, qualified, won, winRate, wonValue }) => {
    const link = (options) => buildSalesLeadsLink(scope, { source, createdInPeriod: true, ...options });
    return (
      <tr key={source ?? "none"}>
        <td className={SALES_TD_CLASS}>{source ? picklistLabel("source", source) : "No source"}</td>
        <td className={SALES_TD_CLASS}>
          <Link to={link()} className={SALES_NUMBER_LINK_CLASS}>{leads}</Link>
        </td>
        <td className={SALES_TD_CLASS}>
          <Link to={link({ reached: "qualified" })} className={SALES_NUMBER_LINK_CLASS}>{qualified}</Link>
        </td>
        <td className={SALES_TD_CLASS}>
          <Link to={link({ stages: ["won"] })} className={SALES_NUMBER_LINK_CLASS}>{won}</Link>
        </td>
        <td className={SALES_TD_CLASS}>
          <span className="flex items-center justify-end gap-2">
            <Progress value={(winRate ?? 0) * 100} className="h-1.5 w-16" aria-hidden="true" />
            {formatPercent(winRate)}
          </span>
        </td>
        <td className={SALES_TD_CLASS}>{formatDealTotals(wonValue)}</td>
      </tr>
    );
  };

  return (
    <SalesTableCard
      title="Source performance"
      description="See which sources bring you clients. The highest won value comes first."
      emptyMessage="No leads created in this period."
      columns={COLUMNS}
      rows={metrics.sources}
      renderRow={sourceRow}
      scope={scope}
    />
  );
}
