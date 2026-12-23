const STATUS_ORDER = ["active", "inactive", "completed"];

// Only development projects save a status. The other kinds save whether they are active.
// Null when it is not known, as on the page of a share link
export function getProjectStatus(project) {
  if (project.status) return project.status;
  if (project.is_active === undefined) return null;
  return project.is_active ? "active" : "inactive";
}

// The projects with this status. "all" gives every project, the active ones first
export function filterProjectsByStatus(projects, status) {
  if (status !== "all") return projects.filter((project) => getProjectStatus(project) === status);
  const position = (project) => STATUS_ORDER.indexOf(getProjectStatus(project));
  return [...projects].sort((a, b) => position(a) - position(b));
}
