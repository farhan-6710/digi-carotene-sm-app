import type { SubtaskRow } from "@/features/tasks-management/types/taskRows";
import type { Subtask } from "@/features/tasks-management/types/types";
import { fromTaskDueAt } from "@/features/tasks-management/utils/taskDueUtils";
import { fallbackAssignees, mapAssigneeRows } from "@/features/tasks-management/utils/taskRowUtils";
import { pickRelation } from "@/shared/utils/pickRelation";

export function mapSubtaskRow(row: SubtaskRow): Subtask {
  const linkedAssignees = mapAssigneeRows(row.task_assignees);
  const assignees =
    linkedAssignees.length > 0
      ? linkedAssignees
      : fallbackAssignees(row.assigned_to_team_member_id, pickRelation(row.assigned_to), null, null);

  return {
    id: row.id,
    parent_task_id: row.parent_id,
    title: row.title,
    description: row.description ?? "",
    created_by_team_member_id: row.created_by_team_member_id,
    created_by_client_id: null,
    assigned_to_team_member_id: row.assigned_to_team_member_id,
    assigned_to_client_id: null,
    priority: row.priority,
    ...fromTaskDueAt(row.due_at),
    status: row.status,
    reviewer_id: row.reviewer_id,
    blocked_reason: row.blocked_reason,
    waiting_note: row.waiting_note,
    version: row.version,
    created_at: row.created_at,
    updated_at: row.updated_at,
    created_by: pickRelation(row.created_by),
    created_by_client: null,
    assigned_to: pickRelation(row.assigned_to),
    assigned_to_client: null,
    assignees,
  };
}
