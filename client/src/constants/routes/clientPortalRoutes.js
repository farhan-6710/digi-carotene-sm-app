import { CLIENT_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";

export const CLIENT_POSTS_PATH = `${CLIENT_PORTAL_BASE_PATH}/posts`;
export const CLIENT_PLANS_PATH = `${CLIENT_PORTAL_BASE_PATH}/plans`;
export const CLIENT_SHOOTS_PATH = `${CLIENT_PORTAL_BASE_PATH}/shoots`;
export const CLIENT_PROJECTS_PATH = `${CLIENT_PORTAL_BASE_PATH}/projects`;
export const CLIENT_TASKS_PATH = `${CLIENT_PORTAL_BASE_PATH}/tasks`;
export const CLIENT_NOTIFICATIONS_PATH = `${CLIENT_PORTAL_BASE_PATH}/notifications`;
export const CLIENT_ACCOUNT_PATH = `${CLIENT_PORTAL_BASE_PATH}/account`;

// Results: how the client's social media and ads do
export const CLIENT_RESULTS_PATH = `${CLIENT_PORTAL_BASE_PATH}/results`;
export const CLIENT_RESULTS_POSTS_PATH = `${CLIENT_RESULTS_PATH}/posts`;
export const CLIENT_RESULTS_ADS_PATH = `${CLIENT_RESULTS_PATH}/ads`;

export function buildClientProjectDetailPath(projectId) {
  return `${CLIENT_PROJECTS_PATH}/${projectId}`;
}

export function buildClientDevProjectDetailPath(projectId) {
  return `${CLIENT_PROJECTS_PATH}/development/${projectId}`;
}

export function buildClientOtherProjectDetailPath(projectId) {
  return `${CLIENT_PROJECTS_PATH}/other/${projectId}`;
}

export function buildClientProductionPlanDetailPath(planId) {
  return `${CLIENT_PLANS_PATH}/${planId}`;
}

export function buildClientTaskDetailPath(taskId) {
  return `${CLIENT_TASKS_PATH}/${taskId}`;
}

export function buildClientSubtaskDetailPath(taskId, subtaskId) {
  return `${CLIENT_TASKS_PATH}/${taskId}/subtasks/${subtaskId}`;
}
