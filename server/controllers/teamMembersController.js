import { getAdmins, LAST_ADMIN } from "../lib/admins";
import { isId } from "../lib/checkId";
import { cleanEmail, cleanText } from "../lib/cleanText";
import { isFilled } from "../lib/isFilled";
import { linkLogin } from "../lib/login/linkLogin";
import { pick } from "../lib/pick";
import { getTeamMemberId, isAdmin } from "../lib/signedInUser";
import { getOrganisationId } from "../lib/organisation";
import { tellOrganisation } from "../lib/tellOrganisation";

const COLUMNS = `id, member_name, email, mobile_number, on_leave, created_at, updated_at,
  role:dc_roles ( id, name, is_admin, permissions )`;

// A client gets only the names
const PORTAL_FIELDS = ["id", "member_name"];

const NOT_ALLOWED = { error: "Only an admin can add or change team members." };
const PICK_A_ROLE = "Pick a role from the list.";

// Why this team member can't be saved, or null when they can. The form shows this text in a toast
function findProblem({ member_name, email, role_id, on_leave }) {
  if (!isFilled(member_name)) return "Name is required.";
  if (!isFilled(email)) return "Email is required.";
  if (!isId(role_id)) return PICK_A_ROLE;
  if (on_leave !== undefined && typeof on_leave !== "boolean") return "Pick on leave or not.";
  return null;
}

// The columns to save. When the form does not send on_leave, the database keeps what it has
function toColumns({ member_name, email, mobile_number, role_id, on_leave }) {
  return {
    member_name: member_name.trim(),
    email: cleanEmail(email),
    mobile_number: cleanText(mobile_number),
    role_id,
    on_leave,
  };
}

// Say what is wrong when saving failed. The database makes sure that there is always an admin
function answerSaveError(error, res) {
  if (error.code === "23505") return res.status(409).json({ error: "This email is already in use. Use another one." });
  if (error.code === "23503") return res.status(400).json({ error: PICK_A_ROLE });
  if (error.message === LAST_ADMIN) return res.status(409).json({ error: LAST_ADMIN });
  throw error;
}

// Get all team members, or only those in ?ids=a,b
export async function getTeamMembers(req, res) {
  const query = res.locals.supabase.from("dc_team_members").select(COLUMNS).order("member_name");

  if (req.query.ids !== undefined) {
    const ids = String(req.query.ids).split(",");
    if (!ids.every(isId)) return res.status(400).json({ error: "The request is not valid." });
    query.in("id", ids);
  }

  const [ownId, { data }] = await Promise.all([getTeamMemberId(res.locals), query.throwOnError()]);
  res.json(ownId ? data : data.map((member) => pick(member, PORTAL_FIELDS)));
}

// Get the names of the admins. Clients use this too, so it sends no emails or phone numbers
export async function getAdminTeamMembers(_req, res) {
  res.json(await getAdmins(res.locals.supabase));
}

// Get one team member
export async function getTeamMember(req, res) {
  const [ownId, { data }] = await Promise.all([
    getTeamMemberId(res.locals),
    res.locals.supabase.from("dc_team_members").select(COLUMNS).eq("id", req.params.id).maybeSingle().throwOnError(),
  ]);
  if (!data) return res.status(404).json({ error: "Team member not found." });
  res.json(ownId ? data : pick(data, PORTAL_FIELDS));
}

// Create a team member, and link the login with the same email
export async function createTeamMember(req, res) {
  if (!(await isAdmin(res.locals))) return res.status(403).json(NOT_ALLOWED);
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const columns = toColumns(req.body);

  const { data, error } = await supabase.from("dc_team_members").insert(columns).select(COLUMNS).single();
  if (error) return answerSaveError(error, res);

  await linkLogin(supabase, data.email);
  tellOrganisation(res.locals, "roles-changed");
  res.status(201).json(data);
}

// Update a team member, and link the login with the same email
export async function updateTeamMember(req, res) {
  if (!(await isAdmin(res.locals))) return res.status(403).json(NOT_ALLOWED);
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const columns = toColumns(req.body);

  // Read now: an admin who changes their own email has no organisation afterwards
  res.locals.organisationId = await getOrganisationId(supabase);
  const { data, error } = await supabase
    .from("dc_team_members")
    .update(columns)
    .eq("id", req.params.id)
    .select(COLUMNS)
    .maybeSingle();
  if (error) return answerSaveError(error, res);
  if (!data) return res.status(404).json({ error: "Team member not found." });

  await linkLogin(supabase, data.email);
  tellOrganisation(res.locals, "roles-changed");
  res.json(data);
}
