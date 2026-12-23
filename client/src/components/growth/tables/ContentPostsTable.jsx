import { ContentPostCaptionCell } from "@/components/growth/tables/ContentPostCaptionCell";
import { ContentPostMetricCell } from "@/components/growth/tables/ContentPostMetricCell";
import {
  CONTENT_POSTS_FACEBOOK_GRID,
  CONTENT_POSTS_INSTAGRAM_GRID,
  facebookPostMetricColumns,
  instagramPostMetricColumns,
} from "@/constants/growth/content/contentPostsTable";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { DataTable } from "@/components/shared/DataTable";
import { cn } from "@/lib/utils";

// The posts of the period with their numbers. An Instagram post links to its own page
export function ContentPostsTable({
  rows,
  variant = "instagram",
}) {
  const { buildPostDetailPath } = useGrowthPaths();
  const isFacebook = variant === "facebook";
  const gridClass = isFacebook ? CONTENT_POSTS_FACEBOOK_GRID : CONTENT_POSTS_INSTAGRAM_GRID;
  const metricColumns = isFacebook ? facebookPostMetricColumns : instagramPostMetricColumns;

  return (
    <DataTable
      title="Post Performance"
      description="Individual post metrics for the selected account and period."
      gridClass={gridClass}
      columns={[
        { label: "Post" },
        { label: "Type" },
        ...metricColumns.map((metric) => ({
          label: metric.label,
          align: "right",
          header: (
            <span className="block whitespace-nowrap">{metric.label}</span>
          ),
        })),
      ]}
      isLoading={false}
      count={rows.length}
      isEmpty={rows.length === 0}
      emptyPicture="no-results"
      emptyMessage="No posts found for this period."
    >
      {rows.map((row) => {
        const metrics = metricColumns.map((metric) => ({
          label: metric.label,
          value: metric.value(row),
          accent: metric.accent,
        }));

        return (
          <div
            key={row.id}
            className={cn(
              "grid items-center gap-3 px-4 py-4 transition-colors hover:bg-muted/10 sm:gap-4 sm:px-6",
              gridClass,
            )}
          >
            <ContentPostCaptionCell
              row={row}
              href={isFacebook ? null : buildPostDetailPath(row.id)}
            />
            <div className="hidden text-sm text-muted-foreground sm:block">
              {row.mediaType}
            </div>
            <div
              className={cn(
                "grid gap-x-3 gap-y-2 sm:contents",
                isFacebook ? "grid-cols-2" : "grid-cols-2 min-[400px]:grid-cols-3",
              )}
            >
              {metrics.map((metric) => (
                <ContentPostMetricCell key={metric.label} {...metric} />
              ))}
            </div>
          </div>
        );
      })}
    </DataTable>
  );
}
