import { Link } from "react-router";

import { ChartCard } from "@/components/shared/ChartCard";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  SALES_NUMBER_LINK_CLASS,
  SALES_TABLE_CLASS,
  SALES_TD_CLASS,
  SALES_TH_CLASS,
} from "@/constants/analytics-reports/sales-report/salesReport";
import { formatDealTotals } from "@/utils/leads/leadFormats";
import { formatPercent } from "@/utils/analytics-reports/sales-report/salesFormats";
import { buildSalesLeadsLink } from "@/utils/analytics-reports/sales-report/salesLeadLinks";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { useTablePagination } from "@/hooks/shared/useTablePagination";
import { Progress } from "@/components/ui/progress";

// Per source, for leads created in the period — which sources produce clients
export function SalesSourceTable({ metrics, scope }) {
  const { picklistLabel } = useCrmConfig();
  const { page, pageCount, setPage, start, end } = useTablePagination({
    total: metrics.sources.length,
    resetKey: JSON.stringify(scope),
  });

  return (
    <ChartCard
      title="Source performance"
      description="See which sources bring you clients. The highest won value comes first."
      contentOf={page}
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
            {metrics.sources.slice(start, end).map((row) => {
              const link = (options) =>
                buildSalesLeadsLink(scope, { source: row.source, createdInPeriod: true, ...options });
              return (
                <tr key={row.source ?? "none"}>
                  <td className={SALES_TD_CLASS}>{row.source ? picklistLabel("source", row.source) : "No source"}</td>
                  <td className={SALES_TD_CLASS}><Link to={link()} className={SALES_NUMBER_LINK_CLASS}>{row.leads}</Link></td>
                  <td className={SALES_TD_CLASS}><Link to={link({ reached: "qualified" })} className={SALES_NUMBER_LINK_CLASS}>{row.qualified}</Link></td>
                  <td className={SALES_TD_CLASS}><Link to={link({ stages: ["won"] })} className={SALES_NUMBER_LINK_CLASS}>{row.won}</Link></td>
                  <td className={SALES_TD_CLASS}>
                    <span className="flex items-center justify-end gap-2">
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
      {pageCount > 1 ? (
        <div className="border-t pt-2.5">
          <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} />
        </div>
      ) : null}
    </ChartCard>
  );
}
