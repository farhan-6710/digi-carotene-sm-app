import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router";
import { Pencil } from "lucide-react";

import { PageContent } from "@/components/layout/PageContent";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { TeamMemberFormDialog } from "@/components/team/TeamMemberFormDialog";
import { TeamMemberProfileCard } from "@/components/team/TeamMemberProfileCard";
import { TeamMemberWork } from "@/components/team/TeamMemberWork";
import { Button } from "@/components/ui/button";
import { TEAM_MANAGEMENT_PATH } from "@/constants/routes/teamMembersRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchTeamMemberPlans } from "@/services/production-plans/planAssignmentsService";
import { fetchTeamMemberProjects } from "@/services/projects/projectAssignmentsService";
import { fetchTeamMember } from "@/services/team/teamMembersService";
import { goBack } from "@/utils/shared/goBack";

const back = { to: TEAM_MANAGEMENT_PATH, label: "Back to team" };

// One team member: profile, and the projects and plans they work on
export function TeamMemberDetailPage() {
  const { memberId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermissions();
  const canManage = can("team.update");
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
        <ErrorBanner message={error?.message ?? "Not found."} onRetry={reload} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={member.member_name}
        back={back}
        actions={
          canManage ? (
            <Button onClick={() => setIsFormOpen(true)}>
              <Pencil />
              Edit Profile
            </Button>
          ) : null
        }
      />

      {error ? <ErrorBanner message={error.message} onRetry={reload} /> : null}

      <TeamMemberProfileCard member={member} />
      <TeamMemberWork
        memberId={member.id}
        projects={projectsQuery.data}
        plans={plansQuery.data}
        canManage={canManage}
      />

      {canManage ? (
        <TeamMemberFormDialog
          member={member}
          open={isFormOpen}
          onOpenChange={setIsFormOpen}
          onDeleted={() => goBack(navigate, location, TEAM_MANAGEMENT_PATH)}
        />
      ) : null}
    </PageContent>
  );
}
