import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { CrmSection } from "@/components/crm/CrmSection";
import { SalesFilterBar } from "@/components/crm/overview/SalesFilterBar";
import { SalesNumbers } from "@/components/crm/overview/SalesNumbers";
import { SalesDashboardSkeleton } from "@/components/crm/skeletons/SalesDashboardSkeleton";
import { DateFilters } from "@/components/shared/DateFilters";
import { TableFilters } from "@/components/shared/TableFilters";
import { LEADS_MANAGEMENT_PATH } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { useOverviewFilters } from "@/hooks/crm/useOverviewFilters";
import { useDateFilters } from "@/hooks/shared/useDateFilters";
import { fetchSalesOverview } from "@/services/crm/salesOverviewService";

// CRM → Overview: what needs action now, the results of a period, and the reasons behind them
export function OverviewPage() {
  // The period is null for "All time"
  const { filter, resolvedRange: period, periodLabel, dateFilterProps } = useDateFilters();
  const { filters, canViewTeam, setOwnerIds, setSources } = useOverviewFilters();
  const config = useCrmConfig();
  const members = useCrmMembers();
  const from = period?.from.toISOString();
  const to = period?.to.toISOString();

  // Fetch the leads, stage changes and activities of the period using the sales overview API
  const overview = useQuery({
    queryKey: QUERY_KEYS.SALES_OVERVIEW(from, to),
    queryFn: () => fetchSalesOverview({ from, to }),
    // The leads change on other pages, so never show older numbers first
    gcTime: 0,
  });

  const isLoading = overview.isPending || config.isLoading || members.isLoading;
  const error = overview.error?.message ?? config.error ?? members.error;
  const reload = () => {
    void overview.refetch();
    void config.reload();
    void members.reload();
  };

  const isThisMonth = filter.mode === "period" && filter.period === "this_month";
  const sourceOptions = config.picklistOptions("source").map((item) => ({ value: item.key, label: item.label }));

  return (
    <CrmSection error={error} onRetry={reload}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-end gap-3">
          <TableFilters title="Date filters" activeCount={1} className="w-full sm:w-auto">
            <DateFilters {...dateFilterProps} />
          </TableFilters>
          <SalesFilterBar
            ownerIds={filters.ownerIds}
            sources={filters.sources}
            canViewTeam={canViewTeam}
            ownerOptions={members.ownerOptions}
            sourceOptions={sourceOptions}
            onOwnerIdsChange={setOwnerIds}
            onSourcesChange={setSources}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {canViewTeam ? "Team numbers" : "Your numbers"} · {periodLabel}
        </p>
      </div>

      {overview.isLoadingError ? null : isLoading ? (
        <SalesDashboardSkeleton />
      ) : overview.data.leads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No leads yet.{" "}
          <Link to={LEADS_MANAGEMENT_PATH} className="font-medium text-primary hover:underline">
            Add your first lead
          </Link>{" "}
          to see sales numbers here.
        </div>
      ) : (
        <SalesNumbers overview={overview.data} scope={{ filters, period, isThisMonth }} members={members} />
      )}
    </CrmSection>
  );
}
