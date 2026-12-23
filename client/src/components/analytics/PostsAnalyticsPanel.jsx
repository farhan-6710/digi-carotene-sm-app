import { useMemo } from "react";

import { PageContent } from "@/components/layout/PageContent";
import { DonutChart } from "@/components/shared/DonutChart";
import { HorizontalBarChart } from "@/components/shared/HorizontalBarChart";
import { MonthlyTrendChart } from "@/components/analytics/MonthlyTrendChart";
import { SessionActivityGraph } from "@/components/analytics/SessionActivityGraph";
import { PostsTopClientsTable } from "@/components/analytics/PostsTopClientsTable";
import {
  buildMonthlyTrend,
  buildPlatformDistribution,
  buildPostsTopClients,
  buildStatusBreakdown,
} from "@/utils/analytics/postsAnalyticsCompute";
import { resolveDateFiltersRange } from "@/utils/shared/dateFiltersUtils";

// The Posts tab: posts by status, platform, month and client, and the activity of this year
export function PostsAnalyticsPanel({ posts, allPosts, filter, periodLabel }) {
  const view = useMemo(() => {
    return {
      topClients: buildPostsTopClients(posts),
      statusBreakdown: buildStatusBreakdown(posts),
      platforms: buildPlatformDistribution(posts),
      trend: buildMonthlyTrend(posts, resolveDateFiltersRange(filter)),
    };
  }, [posts, filter]);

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

      <PostsTopClientsTable clients={view.topClients} />
      <SessionActivityGraph posts={allPosts} />
    </PageContent>
  );
}
