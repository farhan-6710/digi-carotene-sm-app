import { useState } from "react";

import { TeamMemberActiveProductionPlansSection } from "@/components/team/TeamMemberActiveProductionPlansSection";
import { TeamMemberActiveProjectsSection } from "@/components/team/TeamMemberActiveProjectsSection";
import { TeamMemberAssignProductionPlanDialog } from "@/components/team/TeamMemberAssignProductionPlanDialog";
import { TeamMemberAssignProjectDialog } from "@/components/team/TeamMemberAssignProjectDialog";
import { TeamMemberProjectHistorySection } from "@/components/team/TeamMemberProjectHistorySection";
import { encodeProjectKey } from "@/utils/projects/projectKindUtils";

// The active projects and plans of a team member, with the dialogs to assign more, and the project history
export function TeamMemberWork({ memberId, projects, plans, canManage }) {
  const [isAssignProjectOpen, setIsAssignProjectOpen] = useState(false);
  const [isAssignPlanOpen, setIsAssignPlanOpen] = useState(false);

  const { assignments, managedProjects } = projects;
  const { planAssignments, roleAssignedPlans } = plans;
  const activeAssignments = assignments.filter((row) => row.ended_at === null);
  const activePlanAssignments = planAssignments.filter((row) => row.ended_at === null);

  return (
    <>
      <TeamMemberActiveProjectsSection
        memberId={memberId}
        assignments={activeAssignments}
        managedProjects={managedProjects}
        canManage={canManage}
        onAssignClick={() => setIsAssignProjectOpen(true)}
      />
      <TeamMemberActiveProductionPlansSection
        memberId={memberId}
        assignments={activePlanAssignments}
        roleAssignments={roleAssignedPlans}
        canManage={canManage}
        onAssignClick={() => setIsAssignPlanOpen(true)}
      />
      <TeamMemberProjectHistorySection assignments={assignments} />

      {canManage ? (
        <>
          <TeamMemberAssignProjectDialog
            memberId={memberId}
            open={isAssignProjectOpen}
            onOpenChange={setIsAssignProjectOpen}
            activeProjectIds={[
              ...activeAssignments.map((row) => encodeProjectKey(row.project_kind, row.project_id)),
              ...managedProjects.map((project) => encodeProjectKey(project.project_kind, project.id)),
            ]}
          />
          <TeamMemberAssignProductionPlanDialog
            memberId={memberId}
            open={isAssignPlanOpen}
            onOpenChange={setIsAssignPlanOpen}
            activePlanIds={[
              ...activePlanAssignments.map((row) => row.production_plan_id),
              ...roleAssignedPlans.map((plan) => plan.id),
            ]}
          />
        </>
      ) : null}
    </>
  );
}
