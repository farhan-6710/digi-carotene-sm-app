// The column that says whose a record is, for "own". Every other screen uses created_by
const OWNER_COLUMNS = { leads: "owner_id" };

// How far a role may go: "all", "own" or null. access: { is_admin, permissions } from the profile.
// Without "read" nothing else on that screen is allowed
export function getScope(access, permission) {
  if (access?.is_admin) return "all";
  const [screen, action] = permission.split(".");
  const allowed = access?.permissions?.[screen];
  return (allowed?.read && allowed[action]) || null;
}

// can(access, "projects.create"), or can(access, "projects.update", project, teamMemberId) for one record.
// Without a record it says if the role may do it at all. The server only sends records that the role may read
export function can(access, permission, record, teamMemberId) {
  const scope = getScope(access, permission);
  const [screen, action] = permission.split(".");
  if (scope !== "own" || !record || action === "read") return Boolean(scope);
  return Boolean(teamMemberId) && record[OWNER_COLUMNS[screen] ?? "created_by"] === teamMemberId;
}
