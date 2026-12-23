import { TEAM_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";

export const TASKS_PATH = `${TEAM_PORTAL_BASE_PATH}/tasks`;
export const ALL_TASKS_PATH = `${TASKS_PATH}/all`;
export const TODOS_PATH = `${TASKS_PATH}/to-dos`;

export function buildTaskDetailPath(taskId) {
  return `${TASKS_PATH}/${taskId}`;
}

export function buildSubtaskDetailPath(taskId, subtaskId) {
  return `${TASKS_PATH}/${taskId}/subtasks/${subtaskId}`;
}
