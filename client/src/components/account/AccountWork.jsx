import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { TeamMemberWorkCard } from "@/components/team/TeamMemberWorkCard";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchTeamMemberPlans } from "@/services/production-plans/planAssignmentsService";
import { fetchTeamMemberProjects } from "@/services/projects/projectAssignmentsService";
import { toPlanRows, toProjectRows } from "@/utils/team/teamMemberAssignmentUtils";

// True for work that has not ended
const isNow = (assignment) => assignment.ended_at === null;

// The projects and production plans the signed-in team member works on now, as links
export function AccountWork() {
  const { teamMemberId } = useAuth();

  // Fetch their projects and production plans
  const projectsQuery = useQuery({
    queryKey: QUERY_KEYS.TEAM_MEMBER_PROJECTS(teamMemberId),
    queryFn: () => fetchTeamMemberProjects(teamMemberId),
  });
  const plansQuery = useQuery({
    queryKey: QUERY_KEYS.TEAM_MEMBER_PLANS(teamMemberId),
    queryFn: () => fetchTeamMemberPlans(teamMemberId),
  });
  const error = projectsQuery.error ?? plansQuery.error;
  const reload = () => {
    void projectsQuery.refetch();
    void plansQuery.refetch();
  };

  if (projectsQuery.isPending || plansQuery.isPending) {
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
