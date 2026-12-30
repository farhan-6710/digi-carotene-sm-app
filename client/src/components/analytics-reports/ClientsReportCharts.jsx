import { useMemo } from "react";

import { PageContent } from "@/components/layout/PageContent";
import { PostsBreakdownTable } from "@/components/analytics-reports/PostsBreakdownTable";
import { HorizontalBarChart } from "@/components/analytics-reports/HorizontalBarChart";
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
        title="Top clients by posts"
        description={`Number of posts for each client, ${periodLabel.toLowerCase()}.`}
        data={view.topClients}
        emptyMessage="No client posts in this period."
      />

      <PostsBreakdownTable
        title="Posts of each client"
        nameHeader="Client"
        rows={view.breakdowns}
        emptyMessage="No client posts in this period."
      />
    </PageContent>
  );
}
