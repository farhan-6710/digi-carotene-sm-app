import { TASKS_ALL_CLIENTS, TASKS_ALL_PROJECTS } from "@/constants/tasks/taskFilters";
import { encodeProjectKey } from "@/utils/projects/projectKindUtils";

// The project of a task as one text, such as "dev:<id>". "" without a project
export function getTaskProjectKey(task) {
  if (task.sm_project_id) return encodeProjectKey("sm", task.sm_project_id);
  if (task.dev_project_id) return encodeProjectKey("dev", task.dev_project_id);
  if (task.other_project_id) return encodeProjectKey("other", task.other_project_id);
  return "";
}

function getTaskProjectLabel(task) {
  const name = task.projects?.project_name?.trim();
  const clientName = task.projects?.clients?.client_name?.trim();
  return name && clientName ? `${name} (${clientName})` : name;
}

export function filterTasksByProject(tasks, projectKey) {
  if (!projectKey || projectKey === TASKS_ALL_PROJECTS) return tasks;
  return tasks.filter((task) => getTaskProjectKey(task) === projectKey);
}

export function filterTasksByClient(tasks, clientId) {
  if (!clientId || clientId === TASKS_ALL_CLIENTS) return tasks;
  return tasks.filter((task) => task.projects?.clients?.id === clientId);
}

// The choices of a filter by name, each once. pairs: [value, label], left out when one is missing
function toOptions(pairs) {
  const labels = new Map(pairs.filter(([value, label]) => value && label));
  return [...labels]
    .map(([value, label]) => ({ value, label }))
    .toSorted((a, b) => a.label.localeCompare(b.label));
}

// The projects and the clients to choose from: those of the tasks in the list
export const getProjectOptions = (tasks) => toOptions(tasks.map((task) => [getTaskProjectKey(task), getTaskProjectLabel(task)]));

export const getClientOptions = (tasks) =>
  toOptions(tasks.map(({ projects }) => [projects?.clients?.id, projects?.clients?.client_name]));
