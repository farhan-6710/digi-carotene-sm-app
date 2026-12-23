import { AgencyAnalyticsSection } from "@/components/analytics/AgencyAnalyticsSection";
import { PageLayout } from "@/components/layout/PageLayout";
import { ReportsTabs } from "@/components/reports/ReportsTabs";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { usePeriod } from "@/hooks/shared/usePeriod";

// Reports → Team: the work of each team member in a period
export function TeamReportPage() {
  const { period, periodLabel, periodProps } = usePeriod();

  return (
    <PageLayout
      heading="Reports"
      description="How the work is spread over the team."
      tabs={<ReportsTabs activeId="team" />}
      actions={<PeriodPicker {...periodProps} size="default" />}
    >
      <AgencyAnalyticsSection report="team" period={period} periodLabel={periodLabel} />
    </PageLayout>
  );
}
