export const PROJECTS_MANAGEMENT_PATH = "/team-portal/projects-management";

export { PROJECT_COMMITMENTS_PATH } from "@/constants/projects/projectCommitments";
export { OTHER_PROJECTS_MANAGEMENT_PATH } from "@/constants/routes/otherProjectsRoutes";

export function buildProjectDetailPath(projectId) {
  return `${PROJECTS_MANAGEMENT_PATH}/${projectId}`;
}
