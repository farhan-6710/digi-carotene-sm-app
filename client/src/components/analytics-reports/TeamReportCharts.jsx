import { useMemo } from "react";

import { PageContent } from "@/components/layout/PageContent";
import { PostsBreakdownTable } from "@/components/analytics-reports/PostsBreakdownTable";
import { HorizontalBarChart } from "@/components/analytics-reports/HorizontalBarChart";
import {
  buildManagerWorkload,
  buildManagerWorkloadChart,
  buildRoleDistribution,
} from "@/utils/analytics-reports/teamReportNumbers";

// The Team tab: members by role, and the posts on the projects of each manager
export function TeamReportCharts({ posts, projects, teamMembers, periodLabel }) {
  const view = useMemo(() => {
    const workload = buildManagerWorkload(posts, projects, teamMembers);
    return {
      roleDistribution: buildRoleDistribution(teamMembers),
      workloadChart: buildManagerWorkloadChart(workload),
      workload,
    };
  }, [posts, projects, teamMembers]);

  return (
    <PageContent className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <HorizontalBarChart
          title="Team by role"
          description="Your team as it is today, whatever period you choose."
          data={view.roleDistribution}
          valueLabel="Members"
          emptyMessage="No team members yet."
        />
        <HorizontalBarChart
          title="Manager workload"
          description={`Posts in the projects of each manager, ${periodLabel.toLowerCase()}.`}
          data={view.workloadChart}
          emptyMessage="No managed posts in this period."
        />
      </div>

      <PostsBreakdownTable
        title="Posts of each manager"
        nameHeader="Manager"
        rows={view.workload}
        emptyMessage="No managed posts in this period."
      />
    </PageContent>
  );
}
