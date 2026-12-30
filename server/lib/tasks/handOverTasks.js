import { getAllRows } from "../getAllRows";

// The ids of an update go into its address, so they go in groups
const GROUP_SIZE = 200;

// The tasks that this member is the first assignee of. The first is the oldest, then the one with the lowest id
async function findOwnTasks(supabase, memberId) {
  const query = supabase
    .from("dc_task_assignees")
    .select("task_id, created_at, task:dc_tasks ( assignees:dc_task_assignees ( team_member_id ) )")
    .eq("team_member_id", memberId)
    .order("task_id")
    .order("created_at", { referencedTable: "task.assignees" })
    .order("team_member_id", { referencedTable: "task.assignees" });
  const rows = await getAllRows(query);
  return rows.filter((row) => row.task.assignees[0].team_member_id === memberId);
}

// Close the tasks of a member who leaves, and give them to the new owner
export async function handOverTasks(supabase, memberId, newOwnerId) {
  const tasks = await findOwnTasks(supabase, memberId);
  for (let from = 0; from < tasks.length; from += GROUP_SIZE) {
    const group = tasks.slice(from, from + GROUP_SIZE);
    const ids = group.map((row) => row.task_id);
    await supabase.from("dc_tasks").update({ status: "done" }).in("id", ids).throwOnError();

    // With the date of the old assignee, the new owner is the first one too. A new owner who is on it already is skipped
    const assignees = group.map(({ task_id, created_at }) => ({ task_id, team_member_id: newOwnerId, created_at }));
    await supabase
      .from("dc_task_assignees")
      .upsert(assignees, { onConflict: "task_id,team_member_id", ignoreDuplicates: true })
      .throwOnError();
  }
}
