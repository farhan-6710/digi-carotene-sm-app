import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { AgencyAnalyticsPanel } from "@/components/analytics/AgencyAnalyticsPanel";
import { ClientsAnalyticsPanel } from "@/components/analytics/ClientsAnalyticsPanel";
import { EmployeesAnalyticsPanel } from "@/components/analytics/EmployeesAnalyticsPanel";
import { PostsAnalyticsPanel } from "@/components/analytics/PostsAnalyticsPanel";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchAllPosts } from "@/services/posts/postsService";
import { fetchAllProjects } from "@/services/projects/projectsService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { filterPostsByDateRange } from "@/utils/analytics/analyticsFilterUtils";
import { resolveDateFiltersRange } from "@/utils/shared/dateFiltersUtils";

// The open tab of Analytics. Everything loads once, here, so changing the tab or the period loads nothing
export function AgencyAnalyticsSection({ activeTab, filter, periodLabel }) {
  // Fetch every post, client, project and team member
  const posts = useQuery({ queryKey: QUERY_KEYS.ALL_POSTS, queryFn: fetchAllPosts });
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients });
  const projects = useQuery({ queryKey: QUERY_KEYS.ALL_SM_PROJECTS, queryFn: fetchAllProjects });
  const teamMembers = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers });

  // The posts planned in the chosen period, the same ones that the dashboard counts
  const postsInPeriod = useMemo(() => {
    const range = resolveDateFiltersRange(filter);
    return range && posts.data ? filterPostsByDateRange(posts.data, range) : posts.data;
  }, [posts.data, filter]);

  // Only the lists that the open tab shows can hide it
  const listsOfTab = {
    posts: [posts],
    clients: [posts, clients],
    employees: [posts, projects, teamMembers],
    agency: [posts],
  }[activeTab];
  const failed = listsOfTab.filter((list) => list.isError);
  const retry = () => failed.forEach((list) => void list.refetch());

  const renderPanel = () => {
    if (listsOfTab.some((list) => list.isLoadingError)) return null;
    if (listsOfTab.some((list) => list.isPending)) {
      return (
        <div className="space-y-6">
          <ChartSkeleton count={2} />
          <ChartSkeleton chartClassName="h-72" />
        </div>
      );
    }

    const shared = { posts: postsInPeriod, periodLabel };
    if (activeTab === "clients") return <ClientsAnalyticsPanel {...shared} clients={clients.data} />;
    if (activeTab === "employees") {
      return <EmployeesAnalyticsPanel {...shared} projects={projects.data} teamMembers={teamMembers.data} />;
    }
    if (activeTab === "agency") return <AgencyAnalyticsPanel {...shared} filter={filter} />;
    return <PostsAnalyticsPanel {...shared} filter={filter} allPosts={posts.data} />;
  };

  return (
    <>
      {failed.length > 0 ? <ErrorBanner message={failed[0].error.message} onRetry={retry} /> : null}
      {renderPanel()}
    </>
  );
}
