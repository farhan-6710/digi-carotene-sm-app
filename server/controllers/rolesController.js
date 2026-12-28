import { isFilled } from "../lib/isFilled";
import { PERMISSIONS } from "../lib/permissionList";
import { isAdmin } from "../lib/signedInUser";
import { tellOrganisation } from "../lib/tellOrganisation";

const TABLE = "dc_roles";
const COLUMNS = "id, name, is_admin, permissions, members:dc_team_members ( id )";

const NOT_ALLOWED = { error: "Only an admin can manage roles." };
const NOT_FOUND = { error: "Role not found." };
const ADMIN_ROLE = { error: "The Admin role can't be changed or deleted." };

const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);

// True when every action of this screen exists and has a value that it can have
function areKnownActions([screen, actions]) {
  if (!Object.hasOwn(PERMISSIONS, screen) || !isObject(actions)) return false;
  return Object.entries(actions).every(
    ([action, value]) => Object.hasOwn(PERMISSIONS[screen], action) && PERMISSIONS[screen][action].includes(value),
  );
}

// Why this role can't be saved, or null when it can. The form shows this text in a toast
export function findRoleProblem({ name, permissions }) {
  if (!isFilled(name)) return "Role name is required.";
  if (!isObject(permissions) || !Object.entries(permissions).every(areKnownActions)) {
    return "Pick permissions from the list.";
  }
  return null;
}

// A role with how many people have it, instead of their rows
const toRole = ({ members, ...role }) => ({ ...role, member_count: members.length });

// Say what is wrong when saving failed. Only the name must be unique
function answerSaveError(error, res) {
  if (error.code !== "23505") throw error;
  res.status(409).json({ error: "A role with this name already exists." });
}

// One role by its id. Null when it does not exist
async function findRole(supabase, id) {
  const { data } = await supabase.from(TABLE).select(COLUMNS).eq("id", id).maybeSingle().throwOnError();
  return data && toRole(data);
}

// Get every role, the Admin role first and then by name. Only the team gets them
export async function getRoles(_req, res) {
  const { data } = await res.locals.supabase
    .from(TABLE)
    .select(COLUMNS)
    .order("is_admin", { ascending: false })
    .order("name")
    .throwOnError();
  res.json(data.map(toRole));
}

// Create a role: { name, permissions }
export async function createRole(req, res) {
  if (!(await isAdmin(res.locals))) return res.status(403).json(NOT_ALLOWED);
  const problem = findRoleProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { name, permissions } = req.body;
  const { data, error } = await res.locals.supabase
    .from(TABLE)
    .insert({ name: name.trim(), permissions })
    .select(COLUMNS)
    .single();
  if (error) return answerSaveError(error, res);
  tellOrganisation(res.locals, "roles-changed");
  res.status(201).json(toRole(data));
}

// Update a role: { name, permissions }. The people who have it can do more or less at once
export async function updateRole(req, res) {
  if (!(await isAdmin(res.locals))) return res.status(403).json(NOT_ALLOWED);
  const problem = findRoleProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { id } = req.params;
  const role = await findRole(supabase, id);
  if (!role) return res.status(404).json(NOT_FOUND);
  if (role.is_admin) return res.status(409).json(ADMIN_ROLE);

  const { name, permissions } = req.body;
  const { data, error } = await supabase
    .from(TABLE)
    .update({ name: name.trim(), permissions })
    .eq("id", id)
    .select(COLUMNS)
    .maybeSingle();
  if (error) return answerSaveError(error, res);
  if (!data) return res.status(404).json(NOT_FOUND);
  tellOrganisation(res.locals, "roles-changed");
  res.json(toRole(data));
}

// Delete a role that nobody has
export async function deleteRole(req, res) {
  if (!(await isAdmin(res.locals))) return res.status(403).json(NOT_ALLOWED);

  const { supabase } = res.locals;
  const { id } = req.params;
  const role = await findRole(supabase, id);
  if (!role) return res.status(404).json(NOT_FOUND);
  if (role.is_admin) return res.status(409).json(ADMIN_ROLE);
  if (role.member_count > 0) {
    const people = role.member_count === 1 ? "1 person has" : `${role.member_count} people have`;
    return res.status(409).json({ error: `${people} this role. Give them another role first.` });
  }

  const { data } = await supabase.from(TABLE).delete().eq("id", id).select("id").throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  tellOrganisation(res.locals, "roles-changed");
  res.json({ success: true });
}
