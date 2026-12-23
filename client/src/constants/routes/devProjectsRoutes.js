import { PROJECTS_PATH } from "@/constants/routes/projectsRoutes";

export const DEVELOPMENT_PROJECTS_PATH = `${PROJECTS_PATH}/development`;

export function buildDevProjectDetailPath(projectId) {
  return `${DEVELOPMENT_PROJECTS_PATH}/${projectId}`;
}
