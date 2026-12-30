import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { SalesFilterBar } from "@/components/analytics-reports/sales-report/SalesFilterBar";
import { SalesNumbers } from "@/components/analytics-reports/sales-report/SalesNumbers";
import { PageLayout } from "@/components/layout/PageLayout";
import { AnalyticsReportsTabs } from "@/components/analytics-reports/AnalyticsReportsTabs";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { FadeIn } from "@/components/shared/FadeIn";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { StatsCards } from "@/components/shared/StatsCards";
import { LEADS_PATH } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { useSalesReportFilters } from "@/hooks/analytics-reports/sales-report/useSalesReportFilters";
import { usePeriod } from "@/hooks/shared/usePeriod";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchSalesReport } from "@/services/analytics-reports/sales-report/salesReportService";

// Analytics & Reports → Sales: what needs action now, the results of a period, and the reasons behind them
export function SalesReportPage() {
  const navigate = useNavigate();
  const canAddLead = usePermission().can("leads.create");
  // The range is null for "All"
  const { range, periodLabel, periodProps } = usePeriod();
  const { filters, canViewTeam, setOwnerIds, setSources } = useSalesReportFilters();
  const config = useCrmConfig();
  const members = useCrmMembers();
  const from = range?.from.toISOString();
  const to = range?.to.toISOString();

  // Fetch the leads, stage changes and activities of the period using the sales overview API
  const overview = useQuery({
    queryKey: QUERY_KEYS.SALES_OVERVIEW(from, to),
    queryFn: () => fetchSalesReport({ from, to }),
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

  const sourceOptions = config.picklistOptions("source").map((item) => ({ value: item.key, label: item.label }));

  return (
    <PageLayout
      heading="Analytics & Reports"
      description="See how many leads you win, and where you lose them."
      tabs={<AnalyticsReportsTabs activeId="sales" />}
      wideAction={
        <div className="flex items-center gap-2 max-sm:[&>button]:flex-1 max-sm:[&>div]:flex-none">
          <PeriodPicker {...periodProps} size="default" />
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
      }
      error={error}
      onRetry={reload}
    >
      {overview.isLoadingError ? null : (
        <FadeIn as="p" kind="heading" className="text-xs text-muted-foreground">
          {canViewTeam ? "Team numbers" : "Your numbers"} · {periodLabel}
        </FadeIn>
      )}

      {overview.isLoadingError ? null : isLoading ? (
        <>
          <StatsCards cards={[]} isLoading />
          <ChartSkeleton count={2} />
        </>
      ) : overview.data.leads.length === 0 ? (
        <FadeIn as="section" className="raised-card">
          <DataTableEmpty
            picture="no-leads"
            message={`No leads yet.${canAddLead ? " Add the first one to see sales numbers here." : ""}`}
            action={canAddLead ? { label: "Add lead", onClick: () => navigate(LEADS_PATH) } : undefined}
          />
        </FadeIn>
      ) : (
        <SalesNumbers overview={overview.data} scope={{ filters, period: range }} members={members} />
      )}
    </PageLayout>
  );
}
