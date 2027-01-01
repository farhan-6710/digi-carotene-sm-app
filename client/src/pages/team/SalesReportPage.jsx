import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { SalesFilterBar } from "@/components/analytics-reports/sales-report/SalesFilterBar";
import { SalesNumbers } from "@/components/analytics-reports/sales-report/SalesNumbers";
import { PageLayout } from "@/components/layout/PageLayout";
import { AnalyticsReportsTabs } from "@/components/analytics-reports/AnalyticsReportsTabs";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { FadeIn } from "@/components/shared/FadeIn";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { StatsCards } from "@/components/shared/StatsCards";
import { LEADS_PATH } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";
import { useSalesReportFilters } from "@/hooks/analytics-reports/sales-report/useSalesReportFilters";
import { usePeriod } from "@/hooks/shared/usePeriod";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchSalesReport } from "@/services/analytics-reports/sales-report/salesReportService";

// Below the filters: a skeleton, then the numbers, or the first step when there are no leads yet
function SalesReportContent({ isLoading, report, scope, members }) {
  const navigate = useNavigate();
  const canAddLead = usePermission().can("leads.create");

  if (isLoading) {
    return (
      <>
        <StatsCards cards={[]} isLoading />
        <ChartSkeleton count={2} />
      </>
    );
  }

  if (report.leads.length === 0) {
    return (
      <FadeIn as="section" className="card-surface">
        <EmptyState
          picture="no-leads"
          message={`No leads yet.${canAddLead ? " Add the first one to see sales numbers here." : ""}`}
          action={canAddLead ? { label: "Add lead", onClick: () => navigate(LEADS_PATH) } : undefined}
        />
      </FadeIn>
    );
  }

  return <SalesNumbers report={report} scope={scope} members={members} />;
}

// Analytics & Reports → Sales: what needs action now, the results of a period, and the reasons behind them
export function SalesReportPage() {
  // The range is null for "All"
  const { range, periodLabel, periodProps } = usePeriod();
  const { filters, canViewTeam } = useSalesReportFilters();
  const config = useCrmSettings();
  const members = useCrmMembers();
  const from = range?.from.toISOString();
  const to = range?.to.toISOString();

  // Fetch the leads, stage changes and activities of the period using the sales report API
  const reportQuery = useQuery({
    queryKey: QUERY_KEYS.SALES_REPORT(from, to),
    queryFn: () => fetchSalesReport({ from, to }),
    // The leads change on other pages, so never show older numbers first
    gcTime: 0,
  });

  const isLoading = reportQuery.isPending || config.isLoading || members.isLoading;
  const error = reportQuery.error?.message ?? config.error ?? members.error;
  const reload = () => {
    void reportQuery.refetch();
    void config.reload();
    void members.reload();
  };

  return (
    <PageLayout
      heading="Analytics & Reports"
      description="See how many leads you win, and where you lose them."
      tabs={<AnalyticsReportsTabs activeId="sales" />}
      wideAction={
        <div className="flex items-center gap-2 max-sm:[&>button]:flex-1 max-sm:[&>div]:flex-none">
          <PeriodPicker {...periodProps} size="default" />
          <SalesFilterBar />
        </div>
      }
      error={error}
      onRetry={reload}
    >
      {reportQuery.isLoadingError ? null : (
        <>
          <FadeIn as="p" kind="heading" className="text-xs text-muted-foreground">
            {canViewTeam ? "Team numbers" : "Your numbers"} · {periodLabel}
          </FadeIn>
          <SalesReportContent
            isLoading={isLoading}
            report={reportQuery.data}
            scope={{ filters, period: range }}
            members={members}
          />
        </>
      )}
    </PageLayout>
  );
}
