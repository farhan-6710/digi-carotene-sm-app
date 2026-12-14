export const TASKS_MANAGEMENT_PATH = "/team-portal/tasks";
export const ALL_TASKS_PATH = `${TASKS_MANAGEMENT_PATH}/all`;
/** Old URL, kept as a redirect. */
export const LEGACY_TASKS_ROUTE = "tasks-management";

export function buildTaskDetailPath(taskId: string): string {
  return `${TASKS_MANAGEMENT_PATH}/${taskId}`;
}

export function buildSubtaskDetailPath(
  taskId: string,
  subtaskId: string,
): string {
  return `${TASKS_MANAGEMENT_PATH}/${taskId}/subtasks/${subtaskId}`;
}
