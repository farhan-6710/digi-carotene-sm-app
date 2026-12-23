import { TEAM_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";

// The social media projects. The other kinds have their own address below it
export const PROJECTS_PATH = `${TEAM_PORTAL_BASE_PATH}/projects`;
export const PROJECT_COMMITMENTS_PATH = `${PROJECTS_PATH}/commitments`;

export function buildProjectDetailPath(projectId) {
  return `${PROJECTS_PATH}/${projectId}`;
}
