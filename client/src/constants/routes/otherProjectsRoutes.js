import { PROJECTS_PATH } from "@/constants/routes/projectsRoutes";

export const OTHER_PROJECTS_PATH = `${PROJECTS_PATH}/other`;

export function buildOtherProjectDetailPath(projectId) {
  return `${OTHER_PROJECTS_PATH}/${projectId}`;
}
