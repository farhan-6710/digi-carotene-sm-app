import { TASKS_ALL_CLIENTS } from "@/features/tasks-management/constants/taskClientFilter";

function getTaskClientId(task) {
  return task.projects?.clients?.id ?? task.client_id ?? task.client?.id ?? null;
}

function getTaskClientName(task) {
  return (
    task.projects?.clients?.client_name ?? task.client?.client_name ?? null
  );
}

export function filterTasksByClient(tasks, clientId) {
  if (!clientId || clientId === TASKS_ALL_CLIENTS) return tasks;
  return tasks.filter((task) => getTaskClientId(task) === clientId);
}

export function buildTaskClientFilterOptions(tasks) {
  const byId = new Map();
  for (const task of tasks) {
    const id = getTaskClientId(task);
    const name = getTaskClientName(task);
    if (id && name) byId.set(id, name);
  }
  return Array.from(byId.entries())
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
}
