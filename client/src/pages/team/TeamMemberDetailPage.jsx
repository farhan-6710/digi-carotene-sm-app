import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { useLocation, useNavigate, useParams } from "react-router";

import { KeyFacts } from "@/components/shared/KeyFacts";
import { PageContent } from "@/components/layout/PageContent";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { TeamMemberDetailActions } from "@/components/team/TeamMemberDetailActions";
import { TeamMemberDetailsCard } from "@/components/team/TeamMemberDetailsCard";
import { TeamMemberFormSheet } from "@/components/team/TeamMemberFormSheet";
import { TeamMemberWork } from "@/components/team/TeamMemberWork";
import { TEAM_PATH } from "@/constants/routes/teamMembersRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { teamMemberRoleLabel } from "@/constants/team/teamMemberRoles";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchTeamMemberPlans } from "@/services/production-plans/planAssignmentsService";
import { fetchTeamMemberProjects } from "@/services/projects/projectAssignmentsService";
import { fetchTeamMember } from "@/services/team/teamMembersService";
import { goBack } from "@/utils/shared/goBack";

const back = { to: TEAM_PATH, label: "Back to team" };

// True for work that has not ended
const isNow = (assignment) => assignment.ended_at === null;

// One team member: role, what they work on now and before, and their details
export function TeamMemberDetailPage() {
  const { memberId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermissions();
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Fetch the team member, and their projects and production plans
  const memberQuery = useQuery({
    queryKey: QUERY_KEYS.TEAM_MEMBER(memberId),
    queryFn: () => fetchTeamMember(memberId),
  });
  const projectsQuery = useQuery({
    queryKey: QUERY_KEYS.TEAM_MEMBER_PROJECTS(memberId),
    queryFn: () => fetchTeamMemberProjects(memberId),
  });
  const plansQuery = useQuery({
    queryKey: QUERY_KEYS.TEAM_MEMBER_PLANS(memberId),
    queryFn: () => fetchTeamMemberPlans(memberId),
  });
  const member = memberQuery.data;
  const error = memberQuery.error ?? projectsQuery.error ?? plansQuery.error;

  const reload = () => {
    void memberQuery.refetch();
    void projectsQuery.refetch();
    void plansQuery.refetch();
  };

  if (memberQuery.isPending || projectsQuery.isPending || plansQuery.isPending)
    return <DetailPageSkeleton back={back} />;

  if (!member || projectsQuery.isLoadingError || plansQuery.isLoadingError) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Team member" back={back} />
        <ErrorBanner message={error?.message ?? "Team member not found."} onRetry={reload} />
      </section>
    );
  }

  // Their work of now, without what has ended
  const { assignments, managedProjects } = projectsQuery.data;
  const projects = { assignments: assignments.filter(isNow), managedProjects };
  const plans = { ...plansQuery.data, planAssignments: plansQuery.data.planAssignments.filter(isNow) };

  return (
    <PageContent>
      <PageHeader
        heading={member.member_name}
        back={back}
        oneSmallAction
        actions={
          <TeamMemberDetailActions
            member={member}
            onEdit={() => setIsFormOpen(true)}
            onDeleted={() => goBack(navigate, location, TEAM_PATH)}
          />
        }
      />

      {error ? <ErrorBanner message={error.message} onRetry={reload} /> : null}

      <KeyFacts
        facts={[
          { label: "Role", value: teamMemberRoleLabel(member.team_role) },
          { label: "Availability", value: member.on_leave ? "On leave" : "Working" },
          { label: "Projects now", value: projects.assignments.length + managedProjects.length },
          { label: "Production plans now", value: plans.planAssignments.length + plans.roleAssignedPlans.length },
        ]}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-6">
          <TeamMemberWork
            member={member}
            projects={projects}
            plans={plans}
            assignments={assignments}
            canManage={can("team.update")}
          />
        </div>
        <TeamMemberDetailsCard member={member} />
      </div>

      <AnimatePresence>
        {isFormOpen ? <TeamMemberFormSheet member={member} onClose={() => setIsFormOpen(false)} /> : null}
      </AnimatePresence>
    </PageContent>
  );
}
