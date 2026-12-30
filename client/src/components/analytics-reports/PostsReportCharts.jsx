import { useMemo } from "react";

import { PageContent } from "@/components/layout/PageContent";
import { DonutChart } from "@/components/analytics-reports/DonutChart";
import { HorizontalBarChart } from "@/components/analytics-reports/HorizontalBarChart";
import { MonthlyTrendChart } from "@/components/analytics-reports/MonthlyTrendChart";
import { PostActivityGraph } from "@/components/analytics-reports/PostActivityGraph";
import { PostsTopClientsTable } from "@/components/analytics-reports/PostsTopClientsTable";
import {
  buildMonthlyTrend,
  buildPlatformDistribution,
  buildPostsTopClients,
  buildStatusBreakdown,
} from "@/utils/analytics-reports/postsReportNumbers";
import { getPeriodRange } from "@/utils/shared/periods";

// The Posts tab: posts by status, platform, month and client, and the activity of this year
export function PostsReportCharts({ posts, allPosts, period, periodLabel }) {
  const view = useMemo(() => {
    return {
      topClients: buildPostsTopClients(posts),
      statusBreakdown: buildStatusBreakdown(posts),
      platforms: buildPlatformDistribution(posts),
      trend: buildMonthlyTrend(posts, getPeriodRange(period)),
    };
  }, [posts, period]);

  const scopeLabel =
    period.mode === "all" ? "All scheduled posts." : `Posts in ${periodLabel.toLowerCase()}.`;

  return (
    <PageContent className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <DonutChart
          title="Posts by status"
          description={scopeLabel}
          data={view.statusBreakdown}
          centerLabel="Posts"
        />
        <HorizontalBarChart
          title="Posts by platform"
          description={`Posts on each platform, ${periodLabel.toLowerCase()}.`}
          data={view.platforms}
          emptyMessage="No platform data for this period."
        />
      </div>

      <MonthlyTrendChart
        title="Publishing trend"
        description={`Posts by status, ${periodLabel.toLowerCase()}.`}
        data={view.trend}
      />

      <PostsTopClientsTable clients={view.topClients} />
      <PostActivityGraph posts={allPosts} />
    </PageContent>
  );
}
