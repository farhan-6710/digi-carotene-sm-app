import { CLIENT_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";

export const CLIENT_TASKS_PATH = `${CLIENT_PORTAL_BASE_PATH}/tasks`;

export function buildClientTaskDetailPath(taskId) {
  return `${CLIENT_TASKS_PATH}/${taskId}`;
}

export function buildClientSubtaskDetailPath(taskId, subtaskId) {
  return `${CLIENT_TASKS_PATH}/${taskId}/subtasks/${subtaskId}`;
}
