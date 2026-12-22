import { useMemo } from "react";

import { DonutChart } from "@/components/shared/DonutChart";
import { HorizontalBarChart } from "@/components/shared/HorizontalBarChart";
import { MonthlyTrendChart } from "@/components/analytics/MonthlyTrendChart";
import { PageContent } from "@/components/layout/PageContent";
import {
  buildMonthlyTrend,
  buildPlatformDistribution,
  buildStatusBreakdown,
} from "@/utils/analytics/postsAnalyticsCompute";
import { resolveDateFiltersRange } from "@/utils/shared/dateFiltersUtils";

// The Agency tab: posts by month, status and platform
export function AgencyAnalyticsPanel({ posts, filter, periodLabel }) {
  const view = useMemo(() => {
    return {
      statusBreakdown: buildStatusBreakdown(posts),
      platforms: buildPlatformDistribution(posts),
      trend: buildMonthlyTrend(posts, resolveDateFiltersRange(filter)),
    };
  }, [posts, filter]);

  return (
    <PageContent className="space-y-6">
      <MonthlyTrendChart
        title="Agency Publishing Trend"
        description={`Posts by status — ${periodLabel.toLowerCase()}.`}
        data={view.trend}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <DonutChart
          title="Posts by Status"
          description={`Status split for ${periodLabel.toLowerCase()}.`}
          data={view.statusBreakdown}
          centerLabel="Posts"
        />
        <HorizontalBarChart
          title="Platform Mix"
          description={`Content distribution per platform — ${periodLabel.toLowerCase()}.`}
          data={view.platforms}
          color="var(--chart-3)"
          emptyMessage="No platform data in this period."
        />
      </div>
    </PageContent>
  );
}
