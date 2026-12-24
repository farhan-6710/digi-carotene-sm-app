import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { useLocation, useNavigate, useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { ContactButtons } from "@/components/shared/ContactButtons";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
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

// One team member: how to reach them, what they work on now and before, and their details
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
    return <DetailPageSkeleton back={back} hasFacts={false} hasPicture />;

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
        picture={<PersonAvatar name={member.member_name} className="size-13 text-base" />}
        heading={member.member_name}
        description={`${teamMemberRoleLabel(member.team_role)} · ${member.on_leave ? "On leave" : "Working"}`}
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

      <ContactButtons phone={member.mobile_number} email={member.email} />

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
        <TeamMemberDetailsCard
          member={member}
          projectCount={projects.assignments.length + managedProjects.length}
          planCount={plans.planAssignments.length + plans.roleAssignedPlans.length}
        />
      </div>

      <AnimatePresence>
        {isFormOpen ? <TeamMemberFormSheet member={member} onClose={() => setIsFormOpen(false)} /> : null}
      </AnimatePresence>
    </PageContent>
  );
}
