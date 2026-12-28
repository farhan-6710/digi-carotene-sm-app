import { readFileSync } from "node:fs";

// The roles of day one by name, read from the file that puts them in a new database: { "Manager": { is_admin, permissions } }
const sql = readFileSync(new URL("../../supabase/migrations/004_starting_data.sql", import.meta.url), "utf8");
const rows = [...sql.matchAll(/'([^']+)',\s*(true|false),\s*'(\{[^']*\})'/g)];
export const ROLES = Object.fromEntries(
  rows.map(([, name, isAdmin, permissions]) => [name, { is_admin: isAdmin === "true", permissions: JSON.parse(permissions) }]),
);

// A team member as the profile query answers it. Without a role name they have no role
export function memberWith(id, roleName) {
  if (roleName && !ROLES[roleName]) throw new Error(`There is no role ${roleName}`);
  return { id, role: ROLES[roleName] ?? null };
}

// A Manager whose role has everything of a Manager but this screen
export function memberWithout(id, screen) {
  return { id, role: { is_admin: false, permissions: { ...ROLES.Manager.permissions, [screen]: undefined } } };
}
