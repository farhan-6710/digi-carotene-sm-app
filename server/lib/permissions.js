// The answer to someone whose role does not allow it, always with status 403
export const NOT_ALLOWED = { error: "You don't have permission to do that." };

// The column that says whose a record is, for "own". Every other screen uses created_by
const OWNER_COLUMNS = { leads: "owner_id" };

// How far a team member may go with a permission such as "projects.read": "all", "own" or null.
// Without "read" nothing else on that screen is allowed. The client has the same rules
// (client/src/utils/shared/permissions.js), and the database decides in the end
export function getScope(member, permission) {
  if (member?.is_admin) return "all";
  const [screen, action] = permission.split(".");
  const allowed = member?.permissions?.[screen];
  return (allowed?.read && allowed[action]) || null;
}

// True when this team member may do it at all, or with this record: can(member, "clients.update", client).
// The database only gives records that the member may read, so "read" needs no record
export function can(member, permission, record) {
  const scope = getScope(member, permission);
  const [screen, action] = permission.split(".");
  if (scope !== "own" || !record || action === "read") return Boolean(scope);
  return record[OWNER_COLUMNS[screen] ?? "created_by"] === member.id;
}
