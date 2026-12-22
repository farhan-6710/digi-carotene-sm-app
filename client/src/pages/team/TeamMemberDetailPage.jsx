import { useParams } from "react-router";
import { Pencil } from "lucide-react";

import { TeamMemberActiveProductionPlansSection } from "@/components/team/TeamMemberActiveProductionPlansSection";
import { TeamMemberActiveProjectsSection } from "@/components/team/TeamMemberActiveProjectsSection";
import { TeamMemberAssignProductionPlanDialog } from "@/components/team/TeamMemberAssignProductionPlanDialog";
import { TeamMemberAssignProjectDialog } from "@/components/team/TeamMemberAssignProjectDialog";
import { TeamMemberDialog } from "@/components/team/TeamMemberDialog";
import { TeamMemberProjectHistorySection } from "@/components/team/TeamMemberProjectHistorySection";
import { TeamMemberProfileCard } from "@/components/team/TeamMemberProfileCard";
import { TEAM_MANAGEMENT_PATH } from "@/constants/routes/teamMembersRoutes";
import { useTeamMemberDetailPage } from "@/hooks/team/useTeamMemberDetailPage";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";

const backButton = <BackLinkButton to={TEAM_MANAGEMENT_PATH} label="Back to team" />;

export function TeamMemberDetailPage() {
  const { memberId = "" } = useParams();
  const page = useTeamMemberDetailPage(memberId);
  const { member, projectActions, planActions, canManageTeam } = page;

  if (page.isLoading) {
    return <DetailPageLoading backButton={backButton} />;
  }

  if (!member) {
    return (
      <section className="space-y-4">
        <PageHeader backButton={backButton} />
        <ErrorBanner message={page.error ?? "Not found."} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        actions={
          <div className="flex w-full items-center justify-between gap-4">
            {backButton}
            {canManageTeam ? (
              <Button onClick={() => page.memberDialog.openEditDialog(member)}>
                <Pencil className="mr-2 size-4" />
                Edit Profile
              </Button>
            ) : null}
          </div>
        }
      />

      {page.error ? <ErrorBanner message={page.error} /> : null}

      <TeamMemberProfileCard member={member} />

      <TeamMemberActiveProjectsSection
        assignments={page.activeAssignments}
        managedProjects={page.managedProjects}
        isLoading={page.isLoading}
        isSaving={projectActions.isSaving}
        canManage={canManageTeam}
        onAssignClick={() => page.setIsAssignProjectOpen(true)}
        onEndAssignment={projectActions.endAssignment}
      />

      <TeamMemberActiveProductionPlansSection
        assignments={page.activePlanAssignments}
        roleAssignments={page.roleAssignedPlans}
        isLoading={page.isLoading}
        isSaving={planActions.isSaving}
        canManage={canManageTeam}
        onAssignClick={() => page.setIsAssignPlanOpen(true)}
        onEndAssignment={planActions.endAssignment}
      />

      <TeamMemberProjectHistorySection assignments={page.assignments} isLoading={page.isLoading} />

      {canManageTeam ? (
        <>
          <TeamMemberAssignProjectDialog
            open={page.isAssignProjectOpen}
            onOpenChange={page.setIsAssignProjectOpen}
            activeProjectIds={page.activeProjectKeys}
            isSaving={projectActions.isSaving}
            onAssign={projectActions.assignProject}
          />
          <TeamMemberAssignProductionPlanDialog
            open={page.isAssignPlanOpen}
            onOpenChange={page.setIsAssignPlanOpen}
            activePlanIds={page.activePlanIds}
            isSaving={planActions.isSaving}
            onAssign={planActions.assignPlan}
          />
          <TeamMemberDialog {...page.memberDialog.dialog} />
        </>
      ) : null}
    </PageContent>
  );
}
