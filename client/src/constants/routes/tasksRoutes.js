import { TEAM_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";

export const TASKS_PATH = `${TEAM_PORTAL_BASE_PATH}/tasks`;
export const ALL_TASKS_PATH = `${TASKS_PATH}/all`;
export const TODOS_PATH = `${TASKS_PATH}/to-dos`;

// Only the tasks that wait for the person looking: ?show=reviews, late or followed
export const TASKS_SHOW_PARAM = "show";
export const WAITING_TASKS_LABELS = { reviews: "To review", late: "Late", followed: "Late, you follow" };
export const buildWaitingTasksPath = (show) => `${TASKS_PATH}?${TASKS_SHOW_PARAM}=${show}`;

export function buildTaskDetailPath(taskId) {
  return `${TASKS_PATH}/${taskId}`;
}

// The same page, opened at its comments
export const TASK_COMMENTS_HASH = "#comments";
export const buildTaskCommentsPath = (taskId) => `${buildTaskDetailPath(taskId)}${TASK_COMMENTS_HASH}`;

export function buildSubtaskDetailPath(taskId, subtaskId) {
  return `${TASKS_PATH}/${taskId}/subtasks/${subtaskId}`;
}
