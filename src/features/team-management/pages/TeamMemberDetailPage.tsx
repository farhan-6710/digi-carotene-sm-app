import { useParams } from "react-router";
import { Pencil } from "lucide-react";

import { TeamMemberActiveProductionPlansSection } from "@/features/team-management/components/TeamMemberActiveProductionPlansSection";
import { TeamMemberActiveProjectsSection } from "@/features/team-management/components/TeamMemberActiveProjectsSection";
import { TeamMemberAssignProductionPlanDialog } from "@/features/team-management/components/TeamMemberAssignProductionPlanDialog";
import { TeamMemberAssignProjectDialog } from "@/features/team-management/components/TeamMemberAssignProjectDialog";
import { TeamMemberDialog } from "@/features/team-management/components/TeamMemberDialog";
import { TeamMemberProjectHistorySection } from "@/features/team-management/components/TeamMemberProjectHistorySection";
import { TeamMemberProfileCard } from "@/features/team-management/components/TeamMemberProfileCard";
import { TEAM_MANAGEMENT_PATH } from "@/features/team-management/constants/routes";
import { useTeamMemberDetailPage } from "@/features/team-management/hooks/useTeamMemberDetailPage";
import { BackLinkButton } from "@/shared/components/BackLinkButton";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/ui/button";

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
              <Button onClick={() => page.memberDialog.openEditDialog(member)} className="rounded-full shadow-sm">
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
