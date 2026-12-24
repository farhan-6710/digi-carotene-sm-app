import { useMemo } from "react";

import { PageContent } from "@/components/layout/PageContent";
import { PostsBreakdownTable } from "@/components/analytics-reports/PostsBreakdownTable";
import { DonutChart } from "@/components/shared/DonutChart";
import { HorizontalBarChart } from "@/components/shared/HorizontalBarChart";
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
        <DonutChart
          title="Team by Role"
          description="Current team composition."
          data={view.roleDistribution}
          centerLabel="Members"
        />
        <HorizontalBarChart
          title="Manager Workload"
          description={`Posts on managed projects — ${periodLabel.toLowerCase()}.`}
          data={view.workloadChart}
          color="var(--chart-3)"
          emptyMessage="No managed posts in this period."
        />
      </div>

      <PostsBreakdownTable
        title="Manager Output Breakdown"
        nameHeader="Manager"
        rows={view.workload}
        emptyMessage="No managed posts in this period."
      />
    </PageContent>
  );
}
