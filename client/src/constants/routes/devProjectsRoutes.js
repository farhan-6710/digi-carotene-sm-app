import { PROJECTS_PATH } from "@/constants/routes/projectsRoutes";

export const DEV_PROJECTS_PATH = `${PROJECTS_PATH}/development`;

export function buildDevProjectDetailPath(projectId) {
  return `${DEV_PROJECTS_PATH}/${projectId}`;
}
