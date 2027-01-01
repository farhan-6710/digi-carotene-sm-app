import { useMemo } from "react";

import { ActivityTrendCard } from "@/components/analytics-reports/sales-report/ActivityTrendCard";
import { SalesAttentionBanner } from "@/components/analytics-reports/sales-report/SalesAttentionBanner";
import { SalesFunnelCard } from "@/components/analytics-reports/sales-report/SalesFunnelCard";
import { SalesKpiCards } from "@/components/analytics-reports/sales-report/SalesKpiCards";
import { SalesLostReasonsChart } from "@/components/analytics-reports/sales-report/SalesLostReasonsChart";
import { SalesRepTable } from "@/components/analytics-reports/sales-report/SalesRepTable";
import { SalesSourceTable } from "@/components/analytics-reports/sales-report/SalesSourceTable";
import { buildSalesMetrics } from "@/utils/analytics-reports/sales-report/salesMetrics";

// The cards of the sales report. scope: the filters and the period, which the numbers also link to
export function SalesNumbers({ report, scope, members }) {
  const { filters, period } = scope;

  // Count the numbers again only when the leads or the filters change: there can be thousands of leads
  const metrics = useMemo(() => {
    const ownerIds = filters.ownerIds.length ? filters.ownerIds : members.owners.map((owner) => owner.id);
    return buildSalesMetrics(report, filters, period, ownerIds);
  }, [report, filters, period, members.owners]);

  return (
    <>
      <SalesAttentionBanner metrics={metrics} scope={scope} />
      <SalesKpiCards metrics={metrics} scope={scope} />
      <div className="grid items-start gap-section lg:grid-cols-5">
        <div className="min-w-0 lg:col-span-3">
          <SalesFunnelCard metrics={metrics} scope={scope} />
        </div>
        <div className="min-w-0 lg:col-span-2">
          <SalesLostReasonsChart metrics={metrics} scope={scope} />
        </div>
      </div>
      <div className="grid items-start gap-section 2xl:grid-cols-2">
        <SalesSourceTable metrics={metrics} scope={scope} />
        {/* Without the members there are no owners to list */}
        {members.isLoadingError ? null : (
          <SalesRepTable metrics={metrics} scope={scope} memberName={members.memberName} />
        )}
      </div>
      <ActivityTrendCard filters={filters} />
    </>
  );
}
