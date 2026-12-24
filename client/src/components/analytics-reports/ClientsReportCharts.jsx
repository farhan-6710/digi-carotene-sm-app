import { useMemo } from "react";

import { PageContent } from "@/components/layout/PageContent";
import { PostsBreakdownTable } from "@/components/analytics-reports/PostsBreakdownTable";
import { HorizontalBarChart } from "@/components/shared/HorizontalBarChart";
import {
  buildClientBreakdowns,
  buildTopClientsByPosts,
} from "@/utils/analytics-reports/clientsReportNumbers";

// The Clients tab: the posts of each client
export function ClientsReportCharts({ posts, clients, periodLabel }) {
  const view = useMemo(() => {
    const breakdowns = buildClientBreakdowns(posts, clients);
    return {
      topClients: buildTopClientsByPosts(breakdowns),
      breakdowns,
    };
  }, [posts, clients]);

  return (
    <PageContent className="space-y-6">
      <HorizontalBarChart
        title="Top Clients by Posts"
        description={`Post volume per client — ${periodLabel.toLowerCase()}.`}
        data={view.topClients}
        color="var(--chart-1)"
        emptyMessage="No client posts in this period."
      />

      <PostsBreakdownTable
        title="Client Activity Breakdown"
        nameHeader="Client"
        rows={view.breakdowns}
        emptyMessage="No client posts in this period."
      />
    </PageContent>
  );
}
