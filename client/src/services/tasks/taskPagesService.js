import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import { mapSubtaskRow } from "@/utils/tasks/subtaskDb";
import { mapTaskRow } from "@/utils/tasks/taskDb";

// Reads for the task page, the drawer and the client portal. Still straight from Supabase, until those pages move

const selectTasks = () => supabase.from(DB.TASKS.TABLE).select(DB.TASKS.SELECT).is("parent_id", null);
const selectSubtasks = () => supabase.from(DB.SUBTASKS.TABLE).select(DB.SUBTASKS.SELECT).not("parent_id", "is", null);

// The tasks on the client's projects of one kind
async function fetchTasksOnProjects(projectTable, column, clientId) {
  const projects = await supabase.from(projectTable).select("id").eq("client_id", clientId);
  if (projects.error) throw projects.error;
  const ids = projects.data.map((project) => project.id);
  if (ids.length === 0) return [];

  const { data, error } = await selectTasks().in(column, ids);
  if (error) throw error;
  return data.map(mapTaskRow);
}

// Get the tasks of a client's projects, newest change first
export async function fetchTasksForClient(clientId) {
  if (!clientId) return [];
  const lists = await Promise.all([
    fetchTasksOnProjects(DB.PROJECTS.TABLE, "sm_project_id", clientId),
    fetchTasksOnProjects(DB.DEV_PROJECTS.TABLE, "dev_project_id", clientId),
    fetchTasksOnProjects(DB.OTHER_PROJECTS.TABLE, "other_project_id", clientId),
  ]);
  return lists.flat().sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

// Get one task. Null when it does not exist or the user may not see it
export async function fetchTaskById(taskId) {
  const { data, error } = await selectTasks().eq("id", taskId).maybeSingle();
  if (error) throw error;
  return data ? mapTaskRow(data) : null;
}

// Get one subtask
export async function getSubtaskById(id) {
  const { data, error } = await selectSubtasks().eq("id", id).single();
  if (error) throw error;
  return mapSubtaskRow(data);
}

// Get the subtasks of a task, oldest first
export async function fetchSubtasksForTask(parentTaskId) {
  const { data, error } = await selectSubtasks().eq("parent_id", parentTaskId).order("created_at", { ascending: true });
  if (error) throw error;
  return data.map(mapSubtaskRow);
}
