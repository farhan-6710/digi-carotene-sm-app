import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { AgencyAnalyticsPanel } from "@/components/analytics/AgencyAnalyticsPanel";
import { ClientsAnalyticsPanel } from "@/components/analytics/ClientsAnalyticsPanel";
import { EmployeesAnalyticsPanel } from "@/components/analytics/EmployeesAnalyticsPanel";
import { PostsAnalyticsPanel } from "@/components/analytics/PostsAnalyticsPanel";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchAllPosts } from "@/services/posts/postsService";
import { fetchAllProjects } from "@/services/projects/projectsService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { filterPostsByDateRange } from "@/utils/analytics/analyticsFilterUtils";
import { getPeriodRange } from "@/utils/shared/periodUtils";

// The charts and tables of one report: "posts", "clients" or "team". Everything loads once, so another period loads nothing
export function AgencyAnalyticsSection({ report, period, periodLabel }) {
  // Fetch every post, client, project and team member
  const posts = useQuery({ queryKey: QUERY_KEYS.ALL_POSTS, queryFn: fetchAllPosts });
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients });
  const projects = useQuery({ queryKey: QUERY_KEYS.ALL_SM_PROJECTS, queryFn: fetchAllProjects });
  const teamMembers = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers });

  // The posts planned in the chosen period, the same ones that the Dashboard counts
  const postsInPeriod = useMemo(() => {
    const range = getPeriodRange(period);
    return range && posts.data ? filterPostsByDateRange(posts.data, range) : posts.data;
  }, [posts.data, period]);

  // Only the lists that this report shows can hide it
  const lists = {
    posts: [posts],
    clients: [posts, clients],
    team: [posts, projects, teamMembers],
  }[report];
  const failed = lists.filter((list) => list.isError);
  const retry = () => failed.forEach((list) => void list.refetch());

  const renderPanel = () => {
    if (lists.some((list) => list.isLoadingError)) return null;
    if (lists.some((list) => list.isPending)) {
      return (
        <div className="space-y-6">
          <ChartSkeleton count={2} />
          <ChartSkeleton chartClassName="h-72" />
        </div>
      );
    }

    const shared = { posts: postsInPeriod, periodLabel };
    if (report === "clients") return <ClientsAnalyticsPanel {...shared} clients={clients.data} />;
    if (report === "team") {
      return <EmployeesAnalyticsPanel {...shared} projects={projects.data} teamMembers={teamMembers.data} />;
    }
    return (
      <>
        <PostsAnalyticsPanel {...shared} period={period} allPosts={posts.data} />
        <AgencyAnalyticsPanel {...shared} period={period} />
      </>
    );
  };

  return (
    <>
      {failed.length > 0 ? <ErrorBanner message={failed[0].error.message} onRetry={retry} /> : null}
      <TabFadeIn tab={periodLabel} className="space-y-6 empty:hidden">
        {renderPanel()}
      </TabFadeIn>
    </>
  );
}
