import { DEV_PROJECT_STATUS_LABELS } from "@/constants/projects/devProjectStatus";
import {
  buildClientDevProjectDetailPath,
  buildClientOtherProjectDetailPath,
  buildClientProjectDetailPath,
} from "@/constants/routes/clientPortalRoutes";

const activeLabel = (project) => (project.is_active ? "Active" : "Inactive");

// The projects of a client as rows of one table: social media first, then development, then the others
export function buildClientProjectRows({ smProjects, devProjects, otherProjects }) {
  const toRow = (project, kind, detailPath, statusLabel) => ({
    id: project.id,
    project_name: project.project_name,
    project_kind: kind,
    manager_name: project.team_members?.member_name ?? null,
    status_label: statusLabel,
    socials: project.socials,
    detailPath,
  });

  return [
    ...smProjects.map((project) =>
      toRow(project, "sm", buildClientProjectDetailPath(project.id), activeLabel(project)),
    ),
    ...devProjects.map((project) =>
      toRow(project, "dev", buildClientDevProjectDetailPath(project.id), DEV_PROJECT_STATUS_LABELS[project.status]),
    ),
    ...otherProjects.map((project) =>
      toRow(project, "other", buildClientOtherProjectDetailPath(project.id), activeLabel(project)),
    ),
  ];
}
