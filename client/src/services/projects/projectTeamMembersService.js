import {
  DEV_PROJECT_TABLES,
  OTHER_PROJECT_TABLES,
  SM_PROJECT_TABLES,
} from "@/services/db/projectTables";
import {
  assignMemberToProjectIn,
  endProjectSeat,
  fetchManagedProjectsFor,
  fetchMemberProjectAssignments,
} from "@/services/projects/projectAssignmentsService";

const TABLES_BY_KIND = {
  sm: SM_PROJECT_TABLES,
  dev: DEV_PROJECT_TABLES,
  other: OTHER_PROJECT_TABLES,
};

export const PROJECT_KINDS = Object.keys(TABLES_BY_KIND);

/** One member's seats on one kind of project, tagged with that kind. */
export async function fetchMemberAssignments(kind, memberId) {
  const rows = await fetchMemberProjectAssignments(TABLES_BY_KIND[kind], memberId);
  return rows.map((row) => ({ ...row, project_kind: kind }));
}

/** Projects of one kind that the member manages, tagged with that kind. */
export async function fetchManagedProjects(kind, memberId) {
  const rows = await fetchManagedProjectsFor(TABLES_BY_KIND[kind], memberId);
  return rows.map((row) => ({ ...row, project_kind: kind }));
}

export function assignMemberToProject(kind, memberId, projectId) {
  return assignMemberToProjectIn(TABLES_BY_KIND[kind], memberId, projectId);
}

export function endProjectAssignment(kind, assignmentId) {
  return endProjectSeat(TABLES_BY_KIND[kind], assignmentId);
}
