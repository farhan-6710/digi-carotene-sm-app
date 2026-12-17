import { formatCompact } from "@/features/growth-and-analytics/utils/shared/formatters";
import { DonutChart } from "@/shared/components/charts/DonutChart";
import { GrowthPostsDataChart } from "@/features/growth-and-analytics/components/charts/GrowthPostsDataChart";
import type { GrowthDashboardChartsProps } from "@/features/growth-and-analytics/types/chartComponents";
import { PageContent } from "@/shared/components/PageContent";

/** Posts data chart and content-type donut of the live organic dashboard. */
export function GrowthDashboardCharts({ isFacebook, postsDataRows, contentTypeSplit }: GrowthDashboardChartsProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <PageContent className="space-y-6 lg:col-span-2">
        <GrowthPostsDataChart
          title={isFacebook ? "Page Activity" : "Posts Data"}
          description={
            isFacebook
              ? "Daily page media views, engagements, and new follows in the selected range."
              : "Month-by-month totals for the selected metric across all published posts."
          }
          rows={postsDataRows}
        />
      </PageContent>

      <PageContent className="space-y-6 lg:col-span-1">
        <DonutChart
          formatValue={formatCompact}
          title={isFacebook ? "Published Posts" : "Posts by Content Type"}
          description={
            isFacebook
              ? "Posts published in the selected range."
              : "Posts published in the selected range."
          }
          data={contentTypeSplit}
          centerLabel="Posts"
        />
      </PageContent>
    </div>
  );
}
