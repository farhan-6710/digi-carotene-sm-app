import { useMemo } from "react";

import { ActivityTrendCard } from "@/components/crm/overview/ActivityTrendCard";
import { SalesAttentionBanner } from "@/components/crm/overview/SalesAttentionBanner";
import { SalesFunnelCard } from "@/components/crm/overview/SalesFunnelCard";
import { SalesKpiGrid } from "@/components/crm/overview/SalesKpiGrid";
import { SalesLostReasonsChart } from "@/components/crm/overview/SalesLostReasonsChart";
import { SalesRepTable } from "@/components/crm/overview/SalesRepTable";
import { SalesSourceTable } from "@/components/crm/overview/SalesSourceTable";
import { buildSalesMetrics } from "@/utils/crm/salesMetrics";

// The cards of the CRM overview. scope: the filters and the period, which the numbers also link to
export function SalesNumbers({ overview, scope, members }) {
  const { filters, period } = scope;

  // Count the numbers again only when the leads or the filters change: there can be thousands of leads
  const metrics = useMemo(() => {
    const ownerIds = filters.ownerIds.length ? filters.ownerIds : members.owners.map((owner) => owner.id);
    return buildSalesMetrics(overview, filters, period, ownerIds);
  }, [overview, filters, period, members.owners]);

  return (
    <>
      <SalesAttentionBanner metrics={metrics} scope={scope} />
      <SalesKpiGrid metrics={metrics} scope={scope} />
      <div className="grid items-start gap-5 lg:grid-cols-5">
        <div className="min-w-0 lg:col-span-3">
          <SalesFunnelCard metrics={metrics} scope={scope} />
        </div>
        <div className="min-w-0 lg:col-span-2">
          <SalesLostReasonsChart metrics={metrics} scope={scope} />
        </div>
      </div>
      <div className="grid items-start gap-5 2xl:grid-cols-2">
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
