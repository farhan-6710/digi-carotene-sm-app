import { ReportCharts } from "@/components/analytics-reports/ReportCharts";
import { PageLayout } from "@/components/layout/PageLayout";
import { AnalyticsReportsTabs } from "@/components/analytics-reports/AnalyticsReportsTabs";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { usePeriod } from "@/hooks/shared/usePeriod";

// Analytics & Reports → Team: the work of each team member in a period
export function TeamReportPage() {
  const { period, periodLabel, periodProps } = usePeriod();

  return (
    <PageLayout
      heading="Analytics & Reports"
      description="How the work is spread over the team."
      tabs={<AnalyticsReportsTabs activeId="team" />}
      actions={<div className="max-sm:hidden"><PeriodPicker {...periodProps} size="default" /></div>}
    >
      {/* On a phone the period stands below the tabs, as on Sales: long dates beside the title would push the tabs down */}
      <div className="sm:hidden"><PeriodPicker {...periodProps} size="default" /></div>
      <ReportCharts report="team" period={period} periodLabel={periodLabel} />
    </PageLayout>
  );
}
