import { DEV_PROJECT_STATUS_LABELS } from "@/features/dev-projects/constants/devProjectStatus";

const CLIENT_PROJECTS_GRID_CLASS =
  "grid-cols-[minmax(0,1.1fr)_minmax(0,0.7fr)_minmax(0,0.6fr)_minmax(0,0.8fr)_minmax(0,0.5fr)]";
export const CLIENT_PROJECTS_ROW_GRID_CLASS =
  "grid-cols-[minmax(0,1.1fr)_minmax(0,0.7fr)_minmax(0,0.6fr)_minmax(0,0.8fr)_minmax(0,0.5fr)]";

const clientProjectsColumns = [
  { label: "PROJECT" },
  { label: "TYPE" },
  { label: "MANAGER" },
  { label: "SOCIALS" },
  { label: "STATUS" },
];

export const clientProjectsDirectoryConfig = {
  title: "Projects",
  description:
    "Social media, development, and other projects for your brand.",
  gridClass: CLIENT_PROJECTS_GRID_CLASS,
  columns: clientProjectsColumns,
  emptyMessage: "No projects for your brand yet.",
};

export function buildClientPortalProjectRows(
  smProjects,
  smDetailPath,
  devProjects,
  devDetailPath,
  otherProjects,
  otherDetailPath,
) {
  const toRow = (project, kind, detailPath, socials, statusLabel) => ({
    id: project.id,
    project_name: project.project_name,
    project_kind: kind,
    manager_name: project.team_members?.member_name ?? null,
    is_active: project.is_active,
    status_label: statusLabel,
    socials,
    detailPath,
  });

  return [
    ...smProjects.map((project) =>
      toRow(
        project,
        "sm",
        smDetailPath(project.id),
        project.socials,
        project.is_active ? "Active" : "Inactive",
      ),
    ),
    ...devProjects.map((project) =>
      toRow(
        project,
        "dev",
        devDetailPath(project.id),
        null,
        DEV_PROJECT_STATUS_LABELS[project.status],
      ),
    ),
    ...otherProjects.map((project) =>
      toRow(
        project,
        "other",
        otherDetailPath(project.id),
        null,
        project.is_active ? "Active" : "Inactive",
      ),
    ),
  ];
}
