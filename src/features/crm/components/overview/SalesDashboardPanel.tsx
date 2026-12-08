import { Link } from "react-router";

import { SalesFilterBar } from "@/features/analytics/components/sales/SalesFilterBar";
import { SalesFollowUpHealth } from "@/features/analytics/components/sales/SalesFollowUpHealth";
import { SalesFunnelCard } from "@/features/analytics/components/sales/SalesFunnelCard";
import { SalesKpiGrid } from "@/features/analytics/components/sales/SalesKpiGrid";
import { SalesLostReasonsChart } from "@/features/analytics/components/sales/SalesLostReasonsChart";
import { SalesRepTable } from "@/features/analytics/components/sales/SalesRepTable";
import { SalesSourceTable } from "@/features/analytics/components/sales/SalesSourceTable";
import { useSalesDashboard } from "@/features/analytics/hooks/useSalesDashboard";
import type { SalesDashboardPanelProps } from "@/features/analytics/types/salesComponents";
import { LEADS_MANAGEMENT_PATH } from "@/features/crm/constants/routes";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { TableLoadingState } from "@/shared/components/LoadingSpinner";
import { PageContent } from "@/shared/components/PageContent";

/** Analytics → Sales tab (spec E8). Must render inside CrmConfigProvider. */
export function SalesDashboardPanel({ filter, periodLabel }: SalesDashboardPanelProps) {
  const dashboard = useSalesDashboard(filter);
  const { picklistOptions } = useCrmConfig();
  const section = { metrics: dashboard.metrics, scope: dashboard.scope };
  const sourceOptions = picklistOptions("source").map((item) => ({ value: item.key, label: item.label }));

  return (
    <PageContent className="space-y-6">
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
        <TableLoadingState minHeight={320} />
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
        </>
      )}
    </PageContent>
  );
}
