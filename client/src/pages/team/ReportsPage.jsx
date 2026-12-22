import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { ReportStatCards } from "@/components/reports/ReportStatCards";
import { ReportDateRangePicker } from "@/components/reports/ReportDateRangePicker";
import { ReportsTable } from "@/components/reports/ReportsTable";
import { useReportsManagement } from "@/hooks/reports/useReportsManagement";
import { PageContent } from "@/components/layout/PageContent";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";

export function ReportsPage() {
  const {
    statusFilterOptions,
    showAll,
    activeStatuses,
    pickerRange,
    appliedRangeLabel,
    summaries,
    stats,
    isLoading,
    error,
    hasGenerated,
    periodLabel,
    isPickerOpen,
    handlePickerOpenChange,
    toggleStatusFilter,
    handlePickerRangeChange,
    handlePickerKeyDown,
    applyDateRange,
  } = useReportsManagement();

  return (
    <PageContent>
      <PageHeader
        heading="Reports"
        description="View client post activity for any date range. Results are sorted by clients with the most posted content first."
        actions={
          <ReportDateRangePicker
            open={isPickerOpen}
            onOpenChange={handlePickerOpenChange}
            range={pickerRange}
            rangeLabel={appliedRangeLabel}
            onRangeChange={handlePickerRangeChange}
            onApply={() => void applyDateRange()}
            onKeyDown={handlePickerKeyDown}
            isLoading={isLoading}
          />
        }
      />

      {isLoading ? (
        <LoadingSkeleton>
          <ReportStatCards stats={stats} />
        </LoadingSkeleton>
      ) : (
        <ReportStatCards stats={stats} />
      )}

      {error ? <ErrorBanner message={error} /> : null}

      {error && summaries.length === 0 ? null : (
        <ReportsTable
          summaries={summaries}
          isLoading={isLoading}
          hasGenerated={hasGenerated}
          periodLabel={periodLabel}
          statusFilterOptions={statusFilterOptions}
          showAll={showAll}
          activeStatuses={activeStatuses}
          onToggleStatusFilter={toggleStatusFilter}
        />
      )}
    </PageContent>
  );
}
