import { encodeProjectKey } from "@/utils/projects/projectKindUtils";
import { TASKS_ALL_PROJECTS } from "@/constants/tasks/taskFilters";

function getTaskProjectKey(task) {
  if (task.sm_project_id) return encodeProjectKey("sm", task.sm_project_id);
  if (task.dev_project_id) return encodeProjectKey("dev", task.dev_project_id);
  if (task.other_project_id) {
    return encodeProjectKey("other", task.other_project_id);
  }
  return null;
}

function getTaskProjectLabel(task) {
  const name = task.projects?.project_name?.trim();
  if (!name) return null;
  const clientName = task.projects?.clients?.client_name?.trim();
  return clientName ? `${name} (${clientName})` : name;
}

export function filterTasksByProject(tasks, projectKey) {
  if (!projectKey || projectKey === TASKS_ALL_PROJECTS) return tasks;
  return tasks.filter((task) => getTaskProjectKey(task) === projectKey);
}

// The projects to choose from: those of the tasks in the list
export function buildTaskProjectFilterOptions(tasks) {
  const byKey = new Map();
  for (const task of tasks) {
    const key = getTaskProjectKey(task);
    const label = getTaskProjectLabel(task);
    if (key && label) byKey.set(key, label);
  }
  return Array.from(byKey.entries())
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
}
