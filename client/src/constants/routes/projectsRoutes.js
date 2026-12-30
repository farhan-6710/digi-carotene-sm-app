import { TEAM_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";

// The social media projects. The other kinds have their own address below it
export const PROJECTS_PATH = `${TEAM_PORTAL_BASE_PATH}/projects`;
export const PROMISED_POSTS_PATH = `${PROJECTS_PATH}/commitments`;
export const DEV_PROJECTS_PATH = `${PROJECTS_PATH}/development`;
export const OTHER_PROJECTS_PATH = `${PROJECTS_PATH}/other`;

export function buildProjectDetailPath(projectId) {
  return `${PROJECTS_PATH}/${projectId}`;
}

export function buildDevProjectDetailPath(projectId) {
  return `${DEV_PROJECTS_PATH}/${projectId}`;
}

export function buildOtherProjectDetailPath(projectId) {
  return `${OTHER_PROJECTS_PATH}/${projectId}`;
}

// The address of the page of a project, by its kind
export const PROJECT_PAGES = {
  sm: buildProjectDetailPath,
  dev: buildDevProjectDetailPath,
  other: buildOtherProjectDetailPath,
};
