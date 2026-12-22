export const OTHER_PROJECTS_MANAGEMENT_PATH =
  "/team-portal/other-projects-management";

export function buildOtherProjectDetailPath(projectId) {
  return `${OTHER_PROJECTS_MANAGEMENT_PATH}/${projectId}`;
}
