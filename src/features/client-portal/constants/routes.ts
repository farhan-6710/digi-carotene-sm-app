export const CLIENT_PROJECTS_PATH = "/client-portal/projects";
const CLIENT_DEV_PROJECTS_PATH = "/client-portal/dev-projects";
const CLIENT_OTHER_PROJECTS_PATH = "/client-portal/other-projects";
export const CLIENT_PRODUCTION_PLANNER_PATH =
  "/client-portal/production-planner";
export const CLIENT_SHOOT_BOOKINGS_PATH = "/client-portal/shoot-bookings";

export function buildClientProjectDetailPath(projectId: string): string {
  return `${CLIENT_PROJECTS_PATH}/${projectId}`;
}

export function buildClientDevProjectDetailPath(projectId: string): string {
  return `${CLIENT_DEV_PROJECTS_PATH}/${projectId}`;
}

export function buildClientOtherProjectDetailPath(projectId: string): string {
  return `${CLIENT_OTHER_PROJECTS_PATH}/${projectId}`;
}

export function buildClientProductionPlanDetailPath(planId: string): string {
  return `${CLIENT_PRODUCTION_PLANNER_PATH}/${planId}`;
}

export const CLIENT_GROWTH_BASE_PATH = "/client-portal/growth-and-analytics";
