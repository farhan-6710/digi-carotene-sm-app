import { ContentPostCaptionCell } from "@/features/growth-and-analytics/components/tables/ContentPostCaptionCell";
import { ContentPostMetricCell } from "@/features/growth-and-analytics/components/tables/ContentPostMetricCell";
import {
  CONTENT_POSTS_FACEBOOK_GRID,
  CONTENT_POSTS_INSTAGRAM_GRID,
  facebookPostMetricColumns,
  instagramPostMetricColumns,
} from "@/features/growth-and-analytics/constants/content/contentPostsTable";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import type { ContentPostsTableProps } from "@/features/growth-and-analytics/types/components";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { cn } from "@/shared/lib/utils";

export function ContentPostsTable({
  rows,
  variant = "instagram",
}: ContentPostsTableProps) {
  const { buildPostDetailPath } = useGrowthPaths();
  const isFacebook = variant === "facebook";
  const gridClass = isFacebook ? CONTENT_POSTS_FACEBOOK_GRID : CONTENT_POSTS_INSTAGRAM_GRID;
  const metricColumns = isFacebook ? facebookPostMetricColumns : instagramPostMetricColumns;

  return (
    <DirectoryTable
      title="Post Performance"
      description="Individual post metrics for the selected account and period."
      gridClass={gridClass}
      columns={[
        { label: "POST" },
        { label: "TYPE" },
        ...metricColumns.map((metric) => ({
          label: metric.label,
          align: "right" as const,
          header: (
            <span className="block whitespace-nowrap">{metric.label}</span>
          ),
        })),
      ]}
      isLoading={false}
      count={rows.length}
      isEmpty={rows.length === 0}
      emptyMessage="No posts found for this period."
    >
      {rows.map((row) => {
        const canLink = row.linkToDetail !== false && !isFacebook;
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
              href={canLink ? buildPostDetailPath(row.id) : null}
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
    </DirectoryTable>
  );
}
