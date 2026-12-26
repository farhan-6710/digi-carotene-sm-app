import { ReportCharts } from "@/components/analytics-reports/ReportCharts";
import { PageLayout } from "@/components/layout/PageLayout";
import { AnalyticsReportsTabs } from "@/components/analytics-reports/AnalyticsReportsTabs";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { usePeriod } from "@/hooks/shared/usePeriod";

// Analytics & Reports → Posts: the posts of a period and how the agency publishes
export function PostsReportPage() {
  const { period, periodLabel, periodProps } = usePeriod();

  return (
    <PageLayout
      heading="Analytics & Reports"
      description="How many posts go out, and their status."
      tabs={<AnalyticsReportsTabs activeId="posts" />}
      wideAction={<PeriodPicker {...periodProps} size="default" />}
    >
      <ReportCharts report="posts" period={period} periodLabel={periodLabel} />
    </PageLayout>
  );
}
