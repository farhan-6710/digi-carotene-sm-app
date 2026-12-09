import { Link } from "react-router";

import { ChartCard } from "@/features/analytics/components/ChartCard";
import {
  SALES_NUMBER_LINK_CLASS,
  SALES_TABLE_CLASS,
  SALES_TD_CLASS,
  SALES_TH_CLASS,
} from "@/features/crm/constants/salesDashboard";
import type { SalesSectionProps } from "@/features/crm/types/salesComponents";
import { formatDealTotals } from "@/features/crm/utils/leadListFormatUtils";
import { formatPercent } from "@/features/crm/utils/salesFormatUtils";
import { buildSalesLeadsLink } from "@/features/crm/utils/salesLeadLinks";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import { QUALIFIED_STAGES } from "@/features/crm/constants/leadStages";
import { Progress } from "@/shared/ui/progress";

/** Per source, for leads created in the period — which sources produce clients. */
export function SalesSourceTable({ metrics, scope }: SalesSectionProps) {
  const { picklistLabel } = useCrmConfig();

  return (
    <ChartCard
      title="Source performance"
      description="Leads created in the period, by source. Sorted by won value."
      isEmpty={metrics.sources.length === 0}
      emptyMessage="No leads created in this period."
    >
      <div className="overflow-x-auto">
        <table className={SALES_TABLE_CLASS}>
          <thead className="border-b border-border">
            <tr>
              {["Source", "Leads", "Qualified", "Won", "Win rate", "Won value"].map((label) => (
                <th key={label} className={SALES_TH_CLASS}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {metrics.sources.map((row) => {
              const link = (stages?: typeof QUALIFIED_STAGES) =>
                buildSalesLeadsLink(scope, { source: row.source, stages, dateField: "created" });
              return (
                <tr key={row.source ?? "none"}>
                  <td className={SALES_TD_CLASS}>{row.source ? picklistLabel("source", row.source) : "No source"}</td>
                  <td className={SALES_TD_CLASS}><Link to={link()} className={SALES_NUMBER_LINK_CLASS}>{row.leads}</Link></td>
                  <td className={SALES_TD_CLASS}><Link to={link(QUALIFIED_STAGES)} className={SALES_NUMBER_LINK_CLASS}>{row.qualified}</Link></td>
                  <td className={SALES_TD_CLASS}><Link to={link(["won"])} className={SALES_NUMBER_LINK_CLASS}>{row.won}</Link></td>
                  <td className={SALES_TD_CLASS}>
                    <span className="flex items-center gap-2">
                      <Progress value={(row.winRate ?? 0) * 100} className="h-1.5 w-16" aria-hidden="true" />
                      {formatPercent(row.winRate)}
                    </span>
                  </td>
                  <td className={SALES_TD_CLASS}>{formatDealTotals(row.wonValue)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </ChartCard>
  );
}
