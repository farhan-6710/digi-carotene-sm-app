// Make the people of a task in one table match the wanted ones. New people come first, so a failure half way
// never leaves the task without anyone. False when the database did not let everyone be taken off
async function savePeople(supabase, table, taskId, ids) {
  const { data: rows } = await supabase.from(table).select("team_member_id").eq("task_id", taskId).throwOnError();
  const savedIds = rows.map((row) => row.team_member_id);
  const newIds = [...new Set(ids)].filter((id) => !savedIds.includes(id));
  const goneIds = savedIds.filter((id) => !ids.includes(id));

  if (newIds.length) {
    await supabase
      .from(table)
      .insert(newIds.map((id) => ({ task_id: taskId, team_member_id: id })))
      .throwOnError();
  }
  if (!goneIds.length) return true;
  const { data } = await supabase
    .from(table)
    .delete()
    .eq("task_id", taskId)
    .in("team_member_id", goneIds)
    .select("team_member_id")
    .throwOnError();
  return data.length === goneIds.length;
}

// Save the assignees and followers that were sent. Someone who is assigned is not a follower as well.
// False when not everyone could be changed
export async function saveTaskPeople(supabase, taskId, body) {
  const { assignee_ids, follower_ids } = body;
  const results = [];
  if (assignee_ids) {
    results.push(await savePeople(supabase, "dc_task_assignees", taskId, assignee_ids));
  }
  if (follower_ids) {
    const { data: rows } = await supabase
      .from("dc_task_assignees")
      .select("team_member_id")
      .eq("task_id", taskId)
      .throwOnError();
    const assigneeIds = rows.map((row) => row.team_member_id);
    const followerIds = follower_ids.filter((id) => !assigneeIds.includes(id));
    results.push(await savePeople(supabase, "dc_task_followers", taskId, followerIds));
  }
  return results.every(Boolean);
}

// Add a task or subtask with its people. When the people can't be saved, the new task goes away again:
// the user is told that it failed, and saving again must not make a second one
export async function insertTask(supabase, columns, people) {
  const { data: task } = await supabase
    .from("dc_tasks")
    .insert({ ...columns, status: "todo" })
    .select("id, key, title")
    .single()
    .throwOnError();
  try {
    await saveTaskPeople(supabase, task.id, people);
  } catch (error) {
    await supabase.from("dc_tasks").delete().eq("id", task.id);
    throw error;
  }
  return task;
}
