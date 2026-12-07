import { TeamMemberAssignmentsCard } from "@/features/team-management/components/TeamMemberAssignmentsCard";
import type { TeamMemberActiveProjectsSectionProps } from "@/features/team-management/types/teamMemberDetail";
import {
  formatAssignmentDate,
  getAssignmentKindMeta,
  getAssignmentProjectName,
  getManagedProjectKindMeta,
  getManagedProjectLabel,
} from "@/features/team-management/utils/teamMemberAssignmentUtils";
import { encodeProjectKey } from "@/features/sm-projects/utils/projectKindUtils";

export function TeamMemberActiveProjectsSection({
  assignments,
  managedProjects,
  isLoading,
  isSaving,
  canManage,
  onAssignClick,
  onEndAssignment,
}: TeamMemberActiveProjectsSectionProps) {
  const items = [
    ...managedProjects.map((project) => ({
      key: `manager-${project.project_kind}-${project.id}`,
      label: getManagedProjectLabel(project),
      meta: getManagedProjectKindMeta(project),
    })),
    ...assignments.map((assignment) => {
      const since = formatAssignmentDate(assignment.started_at);
      return {
        key: encodeProjectKey(assignment.project_kind, assignment.id),
        label: getAssignmentProjectName(assignment),
        meta: `${getAssignmentKindMeta(assignment)} · Since ${since}`,
        endDescription: `Stop active work on "${getAssignmentProjectName(assignment)}"? Assigned since ${since}. The project will remain in history.`,
      };
    }),
  ];

  return (
    <TeamMemberAssignmentsCard
      title="Active projects"
      description={
        canManage
          ? "Tap a project assignment to end it. Managed projects are edited from Projects."
          : "Projects this team member is currently working on."
      }
      assignLabel="Assign projects"
      emptyMessage="No active projects yet. Assign a project to get started."
      endTitle="End project assignment?"
      fallbackEndDescription="Stop this project assignment?"
      items={items}
      isLoading={isLoading}
      isSaving={isSaving}
      canManage={canManage}
      onAssignClick={onAssignClick}
      onEnd={onEndAssignment}
    />
  );
}
