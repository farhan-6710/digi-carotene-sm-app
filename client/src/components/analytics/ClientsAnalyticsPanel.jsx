import { useMemo } from "react";

import { PageContent } from "@/components/layout/PageContent";
import { AnalyticsBreakdownTable } from "@/components/analytics/AnalyticsBreakdownTable";
import { HorizontalBarChart } from "@/components/shared/HorizontalBarChart";
import {
  buildClientBreakdowns,
  buildTopClientsByPosts,
} from "@/utils/analytics/clientsAnalyticsCompute";

// The Clients tab: the posts of each client
export function ClientsAnalyticsPanel({ posts, clients, periodLabel }) {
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

      <AnalyticsBreakdownTable
        title="Client Activity Breakdown"
        nameHeader="Client"
        rows={view.breakdowns}
        emptyMessage="No client posts in this period."
      />
    </PageContent>
  );
}
