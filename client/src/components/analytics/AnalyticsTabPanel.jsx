import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { AgencyAnalyticsPanel } from "@/components/analytics/AgencyAnalyticsPanel";
import { ClientsAnalyticsPanel } from "@/components/analytics/ClientsAnalyticsPanel";
import { EmployeesAnalyticsPanel } from "@/components/analytics/EmployeesAnalyticsPanel";
import { PostsAnalyticsPanel } from "@/components/analytics/PostsAnalyticsPanel";

function renderAnalyticsPanel(tab, panelProps) {
  switch (tab) {
    case "clients":
      return <ClientsAnalyticsPanel {...panelProps} />;
    case "employees":
      return <EmployeesAnalyticsPanel {...panelProps} />;
    case "agency":
      return <AgencyAnalyticsPanel {...panelProps} />;
    case "posts":
    default:
      return <PostsAnalyticsPanel {...panelProps} />;
  }
}

export function AnalyticsTabPanel({
  activeTab,
  data,
  filteredPosts,
  filter,
  periodLabel,
  isLoading,
}) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <ChartSkeleton count={2} />
        <ChartSkeleton chartClassName="h-72" />
      </div>
    );
  }
  return renderAnalyticsPanel(activeTab, {
    data,
    filteredPosts,
    filter,
    periodLabel,
    isLoading,
  });
}
