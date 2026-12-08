import { Link } from "react-router";

import { ActivityTrendCard } from "@/features/crm/components/overview/ActivityTrendCard";
import { SalesAttentionBanner } from "@/features/crm/components/overview/SalesAttentionBanner";
import { SalesFilterBar } from "@/features/crm/components/overview/SalesFilterBar";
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

/**
 * CRM → Overview (spec E8): filters, what needs action now, period results, then the why
 * (funnel, lost reasons, sources, reps). Must render inside CrmConfigProvider.
 */
export function SalesDashboardPanel({ filter, periodLabel, dateFilters }: SalesDashboardPanelProps) {
  const dashboard = useSalesDashboard(filter);
  const { picklistOptions } = useCrmConfig();
  const section = { metrics: dashboard.metrics, scope: dashboard.scope };
  const sourceOptions = picklistOptions("source").map((item) => ({ value: item.key, label: item.label }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-end gap-3">
          {dateFilters}
          <SalesFilterBar
            ownerIds={dashboard.filters.ownerIds}
            sources={dashboard.filters.sources}
            canViewTeam={dashboard.canViewTeam}
            ownerOptions={dashboard.ownerOptions}
            sourceOptions={sourceOptions}
            onOwnerIdsChange={dashboard.setOwnerIds}
            onSourcesChange={dashboard.setSources}
          />
        </div>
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
          <SalesAttentionBanner {...section} />
          <SalesKpiGrid {...section} />
          <div className="grid items-start gap-5 lg:grid-cols-5">
            <div className="min-w-0 lg:col-span-3">
              <SalesFunnelCard {...section} />
            </div>
            <div className="min-w-0 lg:col-span-2">
              <SalesLostReasonsChart {...section} />
            </div>
          </div>
          <div className="grid items-start gap-5 2xl:grid-cols-2">
            <SalesSourceTable {...section} />
            <SalesRepTable {...section} memberName={dashboard.memberName} />
          </div>
          <ActivityTrendCard />
        </>
      )}
    </div>
  );
}
