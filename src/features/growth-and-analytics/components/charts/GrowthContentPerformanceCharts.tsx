import { GrowthBarChart } from "@/features/growth-and-analytics/components/charts/GrowthBarChart";
import { GrowthDonutChart } from "@/features/growth-and-analytics/components/charts/GrowthDonutChart";
import { ContentPostsTable } from "@/features/growth-and-analytics/components/tables/ContentPostsTable";
import type { GrowthContentPerformanceChartsProps } from "@/features/growth-and-analytics/types/chartComponents";

/** Format charts and the posts table of the live content performance page. */
export function GrowthContentPerformanceCharts({
  isFacebook,
  typeSplit,
  engagementByType,
  postRows,
}: GrowthContentPerformanceChartsProps) {
  return (
    <>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <GrowthDonutChart
          title={isFacebook ? "Published Posts" : "Posts by Content Type"}
          description={
            isFacebook
              ? "Posts published in the selected range."
              : "Distribution of published formats."
          }
          data={typeSplit}
          centerLabel="Posts"
        />
        <GrowthBarChart
          title={
            isFacebook
              ? "Avg Interactions per Post"
              : "Avg Engagement by Format"
          }
          description={
            isFacebook
              ? "Average reactions + comments + shares per post."
              : "Engagement rate (%) by content type."
          }
          data={engagementByType}
          color="var(--accent)"
        />
      </div>

      <ContentPostsTable
        rows={postRows}
        variant={isFacebook ? "facebook" : "instagram"}
      />
    </>
  );
}
