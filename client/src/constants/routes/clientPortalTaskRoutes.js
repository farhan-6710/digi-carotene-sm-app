export const CLIENT_TASKS_PATH = "/client-portal/tasks-management";

export function buildClientTaskDetailPath(taskId) {
  return `${CLIENT_TASKS_PATH}/${taskId}`;
}

export function buildClientSubtaskDetailPath(taskId, subtaskId) {
  return `${CLIENT_TASKS_PATH}/${taskId}/subtasks/${subtaskId}`;
}
