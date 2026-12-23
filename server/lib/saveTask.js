import { hasAssignees } from "./taskColumns";

// Make the people of a task in one table match the wanted ones. New people come first, so a failure half way
// never leaves the task without anyone. False when the database did not let everyone be taken off
async function savePeople(supabase, table, column, taskId, ids) {
  const { data: rows } = await supabase
    .from(table)
    .select(column)
    .eq("task_id", taskId)
    .not(column, "is", null)
    .throwOnError();
  const savedIds = rows.map((row) => row[column]);
  const newIds = [...new Set(ids)].filter((id) => !savedIds.includes(id));
  const goneIds = savedIds.filter((id) => !ids.includes(id));

  if (newIds.length) {
    await supabase
      .from(table)
      .insert(newIds.map((id) => ({ task_id: taskId, [column]: id })))
      .throwOnError();
  }
  if (!goneIds.length) return true;
  const { data } = await supabase
    .from(table)
    .delete()
    .eq("task_id", taskId)
    .in(column, goneIds)
    .select(column)
    .throwOnError();
  return data.length === goneIds.length;
}

// Save the assignees and followers that were sent. Someone who is assigned is not a follower as well.
// False when not everyone could be changed
export async function saveTaskPeople(supabase, taskId, body) {
  const { assignee_ids = [], client_assignee_ids = [], follower_ids } = body;
  const results = [];
  if (hasAssignees(body)) {
    results.push(await savePeople(supabase, "task_assignees", "team_member_id", taskId, assignee_ids));
    results.push(await savePeople(supabase, "task_assignees", "client_id", taskId, client_assignee_ids));
  }
  if (follower_ids) {
    const { data: rows } = await supabase
      .from("task_assignees")
      .select("team_member_id")
      .eq("task_id", taskId)
      .throwOnError();
    const assigneeIds = rows.map((row) => row.team_member_id);
    const followerIds = follower_ids.filter((id) => !assigneeIds.includes(id));
    results.push(await savePeople(supabase, "task_followers", "team_member_id", taskId, followerIds));
  }
  return results.every(Boolean);
}

// Add a task or subtask with its people. When the people can't be saved, the new task goes away again:
// the user is told that it failed, and saving again must not make a second one
export async function insertTask(supabase, columns, people) {
  const { data: task } = await supabase
    .from("tasks")
    .insert({ ...columns, status: "todo" })
    .select("id, key, title")
    .single()
    .throwOnError();
  try {
    await saveTaskPeople(supabase, task.id, people);
  } catch (error) {
    await supabase.from("tasks").delete().eq("id", task.id);
    throw error;
  }
  return task;
}
