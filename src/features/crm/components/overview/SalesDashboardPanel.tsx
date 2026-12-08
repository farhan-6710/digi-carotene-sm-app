import { Link } from "react-router";

import { ActivityTrendCard } from "@/features/crm/components/overview/ActivityTrendCard";
import { SalesFilterBar } from "@/features/crm/components/overview/SalesFilterBar";
import { SalesFollowUpHealth } from "@/features/crm/components/overview/SalesFollowUpHealth";
import { SalesFunnelCard } from "@/features/crm/components/overview/SalesFunnelCard";
import { SalesKpiGrid } from "@/features/crm/components/overview/SalesKpiGrid";
import { SalesLostReasonsChart } from "@/features/crm/components/overview/SalesLostReasonsChart";
import { SalesRepTable } from "@/features/crm/components/overview/SalesRepTable";
import { SalesSourceTable } from "@/features/crm/components/overview/SalesSourceTable";
import { SalesDashboardSkeleton } from "@/features/crm/components/skeletons/SalesDashboardSkeleton";
import { useSalesDashboard } from "@/features/crm/hooks/useSalesDashboard";
import type { SalesDashboardPanelProps } from "@/features/crm/types/salesComponents";
import { LEADS_MANAGEMENT_PATH } from "@/features/crm/constants/routes";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import { ErrorBanner } from "@/shared/components/ErrorBanner";

/** CRM → Overview (spec E8). Must render inside CrmConfigProvider. */
export function SalesDashboardPanel({ filter, periodLabel }: SalesDashboardPanelProps) {
  const dashboard = useSalesDashboard(filter);
  const { picklistOptions } = useCrmConfig();
  const section = { metrics: dashboard.metrics, scope: dashboard.scope };
  const sourceOptions = picklistOptions("source").map((item) => ({ value: item.key, label: item.label }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <SalesFilterBar
          ownerIds={dashboard.filters.ownerIds}
          sources={dashboard.filters.sources}
          canViewTeam={dashboard.canViewTeam}
          ownerOptions={dashboard.ownerOptions}
          sourceOptions={sourceOptions}
          onOwnerIdsChange={dashboard.setOwnerIds}
          onSourcesChange={dashboard.setSources}
        />
        <p className="text-xs text-muted-foreground">
          {dashboard.canViewTeam ? "Team numbers" : "Your numbers"} · {periodLabel}
        </p>
      </div>

      {dashboard.error ? (
        <ErrorBanner message={dashboard.error} onRetry={() => void dashboard.reload()} />
      ) : dashboard.isLoading ? (
        <SalesDashboardSkeleton />
      ) : !dashboard.hasLeads ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No leads yet.{" "}
          <Link to={LEADS_MANAGEMENT_PATH} className="font-medium text-primary hover:underline">
            Add your first lead
          </Link>{" "}
          to see sales numbers here.
        </div>
      ) : (
        <>
          <SalesKpiGrid {...section} />
          <SalesFollowUpHealth {...section} />
          <div className="grid gap-6 lg:grid-cols-2">
            <SalesFunnelCard {...section} />
            <SalesLostReasonsChart {...section} />
          </div>
          <SalesSourceTable {...section} />
          <SalesRepTable {...section} memberName={dashboard.memberName} />
          <ActivityTrendCard />
        </>
      )}
    </div>
  );
}
