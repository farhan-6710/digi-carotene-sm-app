export const PROJECTS_MANAGEMENT_PATH = "/team-portal/projects-management";

export function buildProjectDetailPath(projectId) {
  return `${PROJECTS_MANAGEMENT_PATH}/${projectId}`;
}
