export const CLIENT_PROJECTS_PATH = "/client-portal/projects";
const CLIENT_DEV_PROJECTS_PATH = "/client-portal/dev-projects";
const CLIENT_OTHER_PROJECTS_PATH = "/client-portal/other-projects";
export const CLIENT_POSTS_PATH = "/client-portal/posts";
export const CLIENT_PRODUCTION_PLANNER_PATH = "/client-portal/production-planner";
export const CLIENT_SHOOT_BOOKINGS_PATH = "/client-portal/shoot-bookings";

export function buildClientProjectDetailPath(projectId) {
  return `${CLIENT_PROJECTS_PATH}/${projectId}`;
}

export function buildClientDevProjectDetailPath(projectId) {
  return `${CLIENT_DEV_PROJECTS_PATH}/${projectId}`;
}

export function buildClientOtherProjectDetailPath(projectId) {
  return `${CLIENT_OTHER_PROJECTS_PATH}/${projectId}`;
}

export function buildClientProductionPlanDetailPath(planId) {
  return `${CLIENT_PRODUCTION_PLANNER_PATH}/${planId}`;
}

export const CLIENT_GROWTH_BASE_PATH = "/client-portal/growth-and-analytics";
