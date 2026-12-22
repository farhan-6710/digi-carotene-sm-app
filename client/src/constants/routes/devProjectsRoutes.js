export const DEV_PROJECTS_MANAGEMENT_PATH =
  "/team-portal/dev-projects-management";

export function buildDevProjectDetailPath(projectId) {
  return `${DEV_PROJECTS_MANAGEMENT_PATH}/${projectId}`;
}
