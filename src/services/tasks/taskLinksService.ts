import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import { buildAssigneeRows } from "@/services/tasks/taskColumns";

/** Task ids where the member is tagged. */
export async function fetchTaggedTaskIds(teamMemberId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from(DB.TASK_TAGS.TABLE)
    .select("task_id")
    .eq("team_member_id", teamMemberId);

  if (error) throw error;
  return (data ?? []).map((row) => row.task_id);
}

/** Task ids where the member is an assignee. */
export async function fetchAssignedTaskIdsForMember(teamMemberId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from(DB.TASK_ASSIGNEES.TABLE)
    .select("task_id")
    .eq("team_member_id", teamMemberId);

  if (error) throw error;
  return (data ?? []).map((row) => row.task_id);
}

/** Team-member assignees of a task. A failed read gives an empty list (unchanged legacy behaviour). */
export async function fetchTaskAssigneeTeamMemberIds(taskId: string): Promise<string[]> {
  const { data } = await supabase
    .from(DB.TASK_ASSIGNEES.TABLE)
    .select("team_member_id")
    .eq("task_id", taskId)
    .not("team_member_id", "is", null);
  return data?.map((row) => row.team_member_id as string) ?? [];
}

export async function replaceTaskTags(taskId: string, taggedTeamMemberIds: string[]): Promise<void> {
  const { error: deleteError } = await supabase
    .from(DB.TASK_TAGS.TABLE)
    .delete()
    .eq("task_id", taskId);

  if (deleteError) throw deleteError;

  const uniqueIds = [...new Set(taggedTeamMemberIds)].filter(Boolean);
  if (uniqueIds.length === 0) return;

  const { error: insertError } = await supabase.from(DB.TASK_TAGS.TABLE).insert(
    uniqueIds.map((teamMemberId) => ({
      task_id: taskId,
      team_member_id: teamMemberId,
    })),
  );

  if (insertError) throw insertError;
}

export async function replaceTaskAssignees(
  taskId: string,
  teamMemberIds: string[],
  clientIds: string[],
): Promise<void> {
  const { error: deleteError } = await supabase
    .from(DB.TASK_ASSIGNEES.TABLE)
    .delete()
    .eq("task_id", taskId);

  if (deleteError) throw deleteError;

  const rows = buildAssigneeRows("task_id", taskId, teamMemberIds, clientIds);
  if (rows.length === 0) return;

  const { error: insertError } = await supabase.from(DB.TASK_ASSIGNEES.TABLE).insert(rows);

  if (insertError) throw insertError;
}
