import { useMemo } from "react";

import { PageContent } from "@/components/layout/PageContent";
import { AnalyticsBreakdownTable } from "@/components/analytics/AnalyticsBreakdownTable";
import { HorizontalBarChart } from "@/components/shared/HorizontalBarChart";
import {
  buildClientBreakdowns,
  buildTopClientsByPosts,
} from "@/utils/analytics/clientsAnalyticsCompute";

export function ClientsAnalyticsPanel({
  data,
  filteredPosts,
  periodLabel,
  isLoading,
}) {
  const { clients } = data;

  const view = useMemo(() => {
    const breakdowns = buildClientBreakdowns(filteredPosts, clients);
    return {
      topClients: buildTopClientsByPosts(breakdowns),
      breakdowns,
    };
  }, [filteredPosts, clients]);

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
        isLoading={isLoading}
        emptyMessage="No client posts in this period."
      />
    </PageContent>
  );
}
