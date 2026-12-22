import { formatCompact } from "@/utils/growth/shared/formatters";
import { HorizontalBarChart } from "@/components/shared/HorizontalBarChart";
import { DonutChart } from "@/components/shared/DonutChart";
import { ContentPostsTable } from "@/components/growth/tables/ContentPostsTable";

/** Format charts and the posts table of the live content performance page. */
export function GrowthContentPerformanceCharts({
  isFacebook,
  typeSplit,
  engagementByType,
  postRows,
}) {
  return (
    <>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DonutChart
          formatValue={formatCompact}
          title={isFacebook ? "Published Posts" : "Posts by Content Type"}
          description={
            isFacebook
              ? "Posts published in the selected range."
              : "Distribution of published formats."
          }
          data={typeSplit}
          centerLabel="Posts"
        />
        <HorizontalBarChart
          valueLabel="Value"
          labelWidth={110}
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
