import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { ClientsReportCharts } from "@/components/analytics-reports/ClientsReportCharts";
import { TeamReportCharts } from "@/components/analytics-reports/TeamReportCharts";
import { PostsReportCharts } from "@/components/analytics-reports/PostsReportCharts";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchAllPosts } from "@/services/posts/postsService";
import { fetchAllProjects } from "@/services/projects/projectsService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { filterPostsByDateRange } from "@/utils/posts/filterPostsByDateRange";
import { getPeriodRange } from "@/utils/shared/periods";

// The charts and tables of one report: "posts", "clients" or "team". Everything loads once, so another period loads nothing
export function ReportCharts({ report, period, periodLabel }) {
  // Fetch every post, and the clients, projects and team members for the report that shows them
  const posts = useQuery({ queryKey: QUERY_KEYS.ALL_POSTS, queryFn: fetchAllPosts });
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients, enabled: report === "clients" });
  const projects = useQuery({ queryKey: QUERY_KEYS.ALL_SM_PROJECTS, queryFn: fetchAllProjects, enabled: report === "team" });
  const teamMembers = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers, enabled: report === "team" });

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
        <div className="space-y-section">
          <ChartSkeleton count={2} />
          <ChartSkeleton chartClassName="h-72" />
        </div>
      );
    }

    const shared = { posts: postsInPeriod, periodLabel };
    if (report === "clients") return <ClientsReportCharts {...shared} clients={clients.data} />;
    if (report === "team") {
      return <TeamReportCharts {...shared} projects={projects.data} teamMembers={teamMembers.data} />;
    }
    return <PostsReportCharts {...shared} period={period} allPosts={posts.data} />;
  };

  return (
    <>
      {failed.length > 0 ? <ErrorBanner message={failed[0].error.message} onRetry={retry} /> : null}
      <FadeInOnChange tab={periodLabel} className="space-y-section empty:hidden">
        {renderPanel()}
      </FadeInOnChange>
    </>
  );
}
