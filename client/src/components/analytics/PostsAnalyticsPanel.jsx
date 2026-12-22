import { useMemo } from "react";

import { PageContent } from "@/components/layout/PageContent";
import { DonutChart } from "@/components/shared/DonutChart";
import { HorizontalBarChart } from "@/components/shared/HorizontalBarChart";
import { MonthlyTrendChart } from "@/components/analytics/MonthlyTrendChart";
import { SessionActivityGraph } from "@/components/analytics/SessionActivityGraph";
import { PostsTopClientsTable } from "@/components/analytics/PostsTopClientsTable";
import {
  buildMonthlyTrend,
  buildMonthlyTrendForRange,
  buildPlatformDistribution,
  buildStatusBreakdown,
} from "@/utils/analytics/postsAnalyticsCompute";
import { buildPostsTopClients } from "@/utils/analytics/postsAnalyticsUtils";
import { resolveDateFiltersRange } from "@/utils/shared/dateFiltersUtils";

export function PostsAnalyticsPanel({
  data,
  filteredPosts,
  filter,
  periodLabel,
  isLoading,
}) {
  const view = useMemo(() => {
    const resolvedRange = resolveDateFiltersRange(filter);
    const trend = resolvedRange
      ? buildMonthlyTrendForRange(filteredPosts, resolvedRange)
      : buildMonthlyTrend(filteredPosts, 12);

    return {
      topClients: buildPostsTopClients(filteredPosts),
      statusBreakdown: buildStatusBreakdown(filteredPosts),
      platforms: buildPlatformDistribution(filteredPosts),
      trend,
    };
  }, [filteredPosts, filter]);

  const scopeLabel =
    filter.mode === "all" ? "All scheduled posts." : `Posts in ${periodLabel.toLowerCase()}.`;

  return (
    <PageContent className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <DonutChart
          title="Posts by Status"
          description={scopeLabel}
          data={view.statusBreakdown}
          centerLabel="Posts"
        />
        <HorizontalBarChart
          title="Posts by Platform"
          description={`Platform split for ${periodLabel.toLowerCase()}.`}
          data={view.platforms}
          emptyMessage="No platform data for this period."
        />
      </div>

      <MonthlyTrendChart
        title="Publishing Trend"
        description={`Posts by status — ${periodLabel.toLowerCase()}.`}
        data={view.trend}
      />

      <PostsTopClientsTable clients={view.topClients} isLoading={isLoading} />
      <SessionActivityGraph posts={data.posts} />
    </PageContent>
  );
}
