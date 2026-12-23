import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { SalesFilterBar } from "@/components/crm/overview/SalesFilterBar";
import { SalesNumbers } from "@/components/crm/overview/SalesNumbers";
import { SalesDashboardSkeleton } from "@/components/crm/skeletons/SalesDashboardSkeleton";
import { PageLayout } from "@/components/layout/PageLayout";
import { ReportsTabs } from "@/components/reports/ReportsTabs";
import { FadeIn } from "@/components/shared/FadeIn";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { LEADS_PATH } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { useOverviewFilters } from "@/hooks/crm/useOverviewFilters";
import { usePeriod } from "@/hooks/shared/usePeriod";
import { SkeletonContext } from "@/lib/skeletonContext";
import { fetchSalesOverview } from "@/services/crm/salesOverviewService";

// Reports → Sales: what needs action now, the results of a period, and the reasons behind them
export function SalesReportPage() {
  // The range is null for "All"
  const { period, range, periodLabel, periodProps } = usePeriod();
  const [hasChangedPeriod, setHasChangedPeriod] = useState(false);
  const { filters, canViewTeam, setOwnerIds, setSources } = useOverviewFilters();
  const config = useCrmConfig();
  const members = useCrmMembers();
  const from = range?.from.toISOString();
  const to = range?.to.toISOString();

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

  const changePeriod = (newPeriod) => {
    setHasChangedPeriod(true);
    periodProps.onChange(newPeriod);
  };

  const isThisMonth = period.period === "this_month";
  const sourceOptions = config.picklistOptions("source").map((item) => ({ value: item.key, label: item.label }));

  return (
    <PageLayout
      heading="Reports"
      description="How the pipeline is doing, and where to act."
      tabs={<ReportsTabs activeId="sales" />}
      error={error}
      onRetry={reload}
    >
      <FadeIn className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <PeriodPicker {...periodProps} onChange={changePeriod} size="default" />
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
      </FadeIn>

      {overview.isLoadingError ? null : isLoading ? (
        <SalesDashboardSkeleton />
      ) : overview.data.leads.length === 0 ? (
        <FadeIn className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No leads yet.{" "}
          <Link to={LEADS_PATH} className="font-medium text-primary hover:underline">
            Add your first lead
          </Link>{" "}
          to see sales numbers here.
        </FadeIn>
      ) : (
        // The cards are built again for another period. They come in softly only the first time, then they stand still
        <SkeletonContext.Provider value={hasChangedPeriod}>
          <SalesNumbers overview={overview.data} scope={{ filters, period: range, isThisMonth }} members={members} />
        </SkeletonContext.Provider>
      )}
    </PageLayout>
  );
}
