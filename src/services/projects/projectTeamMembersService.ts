import type { ProjectKind } from "@/features/sm-projects/types/types";
import type { ManagedProjectSummary, MemberProjectAssignment } from "@/features/team-management/types/types";
import {
  DEV_PROJECT_TABLES,
  OTHER_PROJECT_TABLES,
  SM_PROJECT_TABLES,
  type ProjectTables,
} from "@/services/db/projectTables";
import {
  assignMemberToProjectIn,
  endProjectSeat,
  fetchManagedProjectsFor,
  fetchMemberProjectAssignments,
} from "@/services/projects/projectAssignmentsService";

const TABLES_BY_KIND: Record<ProjectKind, ProjectTables> = {
  sm: SM_PROJECT_TABLES,
  dev: DEV_PROJECT_TABLES,
  other: OTHER_PROJECT_TABLES,
};

export const PROJECT_KINDS = Object.keys(TABLES_BY_KIND) as ProjectKind[];

/** One member's seats on one kind of project, tagged with that kind. */
export async function fetchMemberAssignments(kind: ProjectKind, memberId: string): Promise<MemberProjectAssignment[]> {
  const rows = await fetchMemberProjectAssignments(TABLES_BY_KIND[kind], memberId);
  return rows.map((row) => ({ ...row, project_kind: kind }));
}

/** Projects of one kind that the member manages, tagged with that kind. */
export async function fetchManagedProjects(kind: ProjectKind, memberId: string): Promise<ManagedProjectSummary[]> {
  const rows = await fetchManagedProjectsFor(TABLES_BY_KIND[kind], memberId);
  return rows.map((row) => ({ ...row, project_kind: kind }) as ManagedProjectSummary);
}

export function assignMemberToProject(kind: ProjectKind, memberId: string, projectId: string) {
  return assignMemberToProjectIn(TABLES_BY_KIND[kind], memberId, projectId);
}

export function endProjectAssignment(kind: ProjectKind, assignmentId: string) {
  return endProjectSeat(TABLES_BY_KIND[kind], assignmentId);
}
