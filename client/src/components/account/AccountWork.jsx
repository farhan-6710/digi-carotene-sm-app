import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { TeamMemberWorkCard } from "@/components/team/TeamMemberWorkCard";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchTeamMemberPlans } from "@/services/production-plans/planAssignmentsService";
import { fetchTeamMemberProjects } from "@/services/projects/projectAssignmentsService";
import { toPlanRows, toProjectRows } from "@/utils/team/teamMemberAssignmentUtils";

// True for work that has not ended
const isNow = (assignment) => assignment.ended_at === null;

// The projects and production plans the signed-in team member works on now, as links
export function AccountWork() {
  const { teamMemberId } = useAuth();
  const { can } = usePermission();

  // Fetch their projects and production plans, as far as their role opens them
  const projectsQuery = useQuery({
    queryKey: QUERY_KEYS.TEAM_MEMBER_PROJECTS(teamMemberId),
    queryFn: () => fetchTeamMemberProjects(teamMemberId),
    enabled: can("projects.read"),
  });
  const plansQuery = useQuery({
    queryKey: QUERY_KEYS.TEAM_MEMBER_PLANS(teamMemberId),
    queryFn: () => fetchTeamMemberPlans(teamMemberId),
    enabled: can("productionPlans.read"),
  });
  const error = projectsQuery.error ?? plansQuery.error;
  const reload = () => {
    if (projectsQuery.isError) void projectsQuery.refetch();
    if (plansQuery.isError) void plansQuery.refetch();
  };

  if (projectsQuery.isLoading || plansQuery.isLoading) {
    return (
      <div className="raised-card px-4 py-2 sm:px-5">
        <RowsSkeleton rows={4} />
      </div>
    );
  }

  return (
    <>
      {error ? <ErrorBanner message={error.message} onRetry={reload} /> : null}
      {projectsQuery.data ? (
        <TeamMemberWorkCard
          title="Your projects"
          emptyMessage="You are not on a project now. Projects you join appear here."
          rows={toProjectRows({
            ...projectsQuery.data,
            assignments: projectsQuery.data.assignments.filter(isNow),
          })}
        />
      ) : null}
      {plansQuery.data ? (
        <TeamMemberWorkCard
          title="Your production plans"
          emptyMessage="You are not on a production plan now. Plans you join appear here."
          rows={toPlanRows({
            ...plansQuery.data,
            planAssignments: plansQuery.data.planAssignments.filter(isNow),
          })}
        />
      ) : null}
    </>
  );
}
