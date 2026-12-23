import { TeamMemberAssignmentsCard } from "@/components/team/TeamMemberAssignmentsCard";
import {
  formatAssignmentDate,
  getAssignmentKindMeta,
  getAssignmentProjectName,
  getManagedProjectKindMeta,
} from "@/utils/team/teamMemberAssignmentUtils";
import { getProjectDisplayLabel } from "@/utils/projects/projectFormUtils";
import { endProjectAssignment } from "@/services/projects/projectAssignmentsService";
import { encodeProjectKey, parseProjectKey } from "@/utils/projects/projectKindUtils";

// key: made with encodeProjectKey below
function endAssignment(key) {
  const { kind, id } = parseProjectKey(key);
  return endProjectAssignment(kind, id);
}

// The projects a team member works on or manages
export function TeamMemberActiveProjectsSection({
  memberId,
  assignments,
  managedProjects,
  canManage,
  onAssignClick,
}) {
  const items = [
    ...managedProjects.map((project) => ({
      key: `manager-${project.project_kind}-${project.id}`,
      label: getProjectDisplayLabel(project),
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
      memberId={memberId}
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
      canManage={canManage}
      onAssignClick={onAssignClick}
      endAssignment={endAssignment}
      endedMessage="Project assignment ended successfully."
    />
  );
}
