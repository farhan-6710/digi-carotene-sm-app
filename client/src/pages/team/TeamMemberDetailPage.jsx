import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { useLocation, useNavigate, useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { RecordColumns } from "@/components/shared/RecordColumns";
import { TeamMemberDetailsCard } from "@/components/team/TeamMemberDetailsCard";
import { TeamMemberFormSheet } from "@/components/team/TeamMemberFormSheet";
import { TeamMemberHero } from "@/components/team/TeamMemberHero";
import { TeamMemberProjectHistory } from "@/components/team/TeamMemberProjectHistory";
import { TeamMemberTasks } from "@/components/team/TeamMemberTasks";
import { TeamMemberWork } from "@/components/team/TeamMemberWork";
import { TEAM_PATH } from "@/constants/routes/teamMembersRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchTeamMemberPlans } from "@/services/production-plans/planAssignmentsService";
import { fetchTeamMemberProjects } from "@/services/projects/projectAssignmentsService";
import { fetchMyTasks } from "@/services/tasks/tasksService";
import { fetchTeamMember } from "@/services/team/teamMembersService";
import { goBack } from "@/utils/shared/goBack";

const back = { to: TEAM_PATH, label: "Back to team" };

// True for work that has not ended
const isNow = (assignment) => assignment.ended_at === null;

// One team member: how to reach them, how much they work on, their tasks, projects and plans, and their details
export function TeamMemberDetailPage() {
  const { memberId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermissions();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [openSheet, setOpenSheet] = useState(null);

  // Fetch the team member, and their projects, production plans and tasks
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
  const tasksQuery = useQuery({
    queryKey: QUERY_KEYS.MY_TASKS(memberId),
    queryFn: () => fetchMyTasks({ member_id: memberId }),
  });
  const member = memberQuery.data;

  // The page shows once everything has loaded. Tasks that did not load leave out only their own parts
  const queries = [memberQuery, projectsQuery, plansQuery];
  const error = queries.find((query) => query.isError)?.error;
  const reload = () => queries.forEach((query) => void query.refetch());

  if (tasksQuery.isPending || queries.some((query) => query.isPending)) return <DetailPageSkeleton back={back} hasPicture />;

  if (!member || queries.some((query) => query.isLoadingError)) {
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
    <PageContent className="space-y-5">
      <TeamMemberHero
        member={member}
        projects={projects}
        plans={plans}
        tasks={tasksQuery.data}
        back={back}
        canManage={can("team.update")}
        onAssignProjects={() => setOpenSheet("projects")}
        onEdit={() => setIsFormOpen(true)}
        onDeleted={() => goBack(navigate, location, TEAM_PATH)}
      />

      {error ? <ErrorBanner message={error.message} onRetry={reload} /> : null}

      <RecordColumns side={<TeamMemberDetailsCard member={member} />}>
        <TeamMemberTasks memberId={memberId} tasksQuery={tasksQuery} />
        <TeamMemberWork
          member={member}
          projects={projects}
          plans={plans}
          canManage={can("team.update")}
          openSheet={openSheet}
          onOpenSheet={setOpenSheet}
        />
        <TeamMemberProjectHistory assignments={assignments} />
      </RecordColumns>

      <AnimatePresence>
        {isFormOpen ? <TeamMemberFormSheet member={member} onClose={() => setIsFormOpen(false)} /> : null}
      </AnimatePresence>
    </PageContent>
  );
}
