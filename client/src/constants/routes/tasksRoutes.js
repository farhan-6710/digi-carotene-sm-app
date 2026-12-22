export const TASKS_MANAGEMENT_PATH = "/team-portal/tasks";
export const ALL_TASKS_PATH = `${TASKS_MANAGEMENT_PATH}/all`;

export function buildTaskDetailPath(taskId) {
  return `${TASKS_MANAGEMENT_PATH}/${taskId}`;
}

export function buildSubtaskDetailPath(taskId, subtaskId) {
  return `${TASKS_MANAGEMENT_PATH}/${taskId}/subtasks/${subtaskId}`;
}
