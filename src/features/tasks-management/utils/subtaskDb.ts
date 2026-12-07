import type { SubtaskRow } from "@/features/tasks-management/types/taskRows";
import type { Subtask } from "@/features/tasks-management/types/types";
import { fallbackAssignees, mapAssigneeRows } from "@/features/tasks-management/utils/taskRowUtils";
import { pickRelation } from "@/shared/utils/pickRelation";

export function mapSubtaskRow(row: SubtaskRow): Subtask {
  const linkedAssignees = mapAssigneeRows(row.subtask_assignees);
  const assignees =
    linkedAssignees.length > 0
      ? linkedAssignees
      : fallbackAssignees(
          row.assigned_to_team_member_id,
          pickRelation(row.assigned_to),
          row.assigned_to_client_id,
          pickRelation(row.assigned_to_client),
        );

  return {
    id: row.id,
    parent_task_id: row.parent_task_id,
    title: row.title,
    description: row.description,
    created_by_team_member_id: row.created_by_team_member_id,
    created_by_client_id: row.created_by_client_id,
    assigned_to_team_member_id: row.assigned_to_team_member_id,
    assigned_to_client_id: row.assigned_to_client_id,
    priority: row.priority,
    eta_date: row.eta_date,
    eta_time: row.eta_time,
    status: row.status,
    created_at: row.created_at,
    updated_at: row.updated_at,
    created_by: pickRelation(row.created_by),
    created_by_client: pickRelation(row.created_by_client),
    assigned_to: pickRelation(row.assigned_to),
    assigned_to_client: pickRelation(row.assigned_to_client),
    assignees,
  };
}
