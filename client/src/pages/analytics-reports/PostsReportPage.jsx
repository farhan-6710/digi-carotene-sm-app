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
      description="How many posts go out, of which kind and with which status."
      tabs={<AnalyticsReportsTabs activeId="posts" />}
      actions={<div className="max-sm:hidden"><PeriodPicker {...periodProps} size="default" /></div>}
    >
      {/* On a phone the period stands below the tabs, as on Sales: long dates beside the title would push the tabs down */}
      <div className="sm:hidden"><PeriodPicker {...periodProps} size="default" /></div>
      <ReportCharts report="posts" period={period} periodLabel={periodLabel} />
    </PageLayout>
  );
}
