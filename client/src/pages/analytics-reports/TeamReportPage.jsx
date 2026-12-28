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
      description="See how the work is spread over your team."
      tabs={<AnalyticsReportsTabs activeId="team" />}
      wideAction={<PeriodPicker {...periodProps} size="default" />}
    >
      <ReportCharts report="team" period={period} periodLabel={periodLabel} />
    </PageLayout>
  );
}
