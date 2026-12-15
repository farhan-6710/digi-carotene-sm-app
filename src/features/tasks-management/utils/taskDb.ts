import type { NestedProject, TaskRow } from "@/features/tasks-management/types/taskRows";
import type { Task, TaskMemberRef, TaskProjectRef } from "@/features/tasks-management/types/types";
import { fromTaskDueAt } from "@/features/tasks-management/utils/taskDueUtils";
import { fallbackAssignees, mapAssigneeRows, resolveClientRef } from "@/features/tasks-management/utils/taskRowUtils";
import { pickRelation } from "@/shared/utils/pickRelation";

function mapNestedProject(project: NestedProject | null): TaskProjectRef | null {
  if (!project) return null;
  const projectClient = pickRelation(project.clients);
  const manager = pickRelation(project.manager);
  return {
    id: project.id,
    project_name: project.project_name,
    manager_id: project.manager_id,
    manager:
      manager ??
      (project.manager_id
        ? { id: project.manager_id, member_name: "—" }
        : null),
    clients: projectClient,
  };
}

export function mapTaskRow(row: TaskRow): Task {
  const smProject = mapNestedProject(pickRelation(row.projects));
  const devProject = mapNestedProject(pickRelation(row.dev_projects));
  const otherProject = mapNestedProject(pickRelation(row.other_projects));
  const projects = smProject ?? devProject ?? otherProject;
  const projectClient = projects?.clients ?? null;

  const client = resolveClientRef(pickRelation(row.client), row.client_id, projectClient);
  const dependency_client = resolveClientRef(
    pickRelation(row.dependency_client),
    row.dependency_client_id,
    projectClient,
  );

  const followers: TaskMemberRef[] = (row.task_followers ?? [])
    .map((follower) => {
      const member = pickRelation(follower.team_members);
      if (member) return member;
      return { id: follower.team_member_id, member_name: "—" };
    })
    .filter((member) => Boolean(member.id));

  const linkedAssignees = mapAssigneeRows(row.task_assignees);
  const assignees =
    linkedAssignees.length > 0
      ? linkedAssignees
      : fallbackAssignees(row.assigned_to_team_member_id, pickRelation(row.assigned_to), row.client_id, client);

  return {
    id: row.id,
    client_visible: row.client_visible,
    type: row.type,
    key: row.key,
    parent_id: row.parent_id,
    sm_project_id: row.sm_project_id,
    dev_project_id: row.dev_project_id,
    other_project_id: row.other_project_id,
    client_id: row.client_id,
    dependency_client_id: row.dependency_client_id,
    title: row.title,
    description: row.description,
    created_by_team_member_id: row.created_by_team_member_id,
    assigned_to_team_member_id: row.assigned_to_team_member_id,
    priority: row.priority,
    ...fromTaskDueAt(row.due_at),
    status: row.status,
    reviewer_id: row.reviewer_id,
    blocked_reason: row.blocked_reason,
    waiting_note: row.waiting_note,
    version: row.version,
    created_at: row.created_at,
    updated_at: row.updated_at,
    projects,
    client,
    dependency_client,
    created_by: pickRelation(row.created_by),
    assigned_to: pickRelation(row.assigned_to),
    followers,
    assignees,
  };
}
