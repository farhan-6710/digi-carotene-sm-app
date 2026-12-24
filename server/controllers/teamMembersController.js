import { isId } from "../lib/checkId";
import { cleanEmail, cleanText } from "../lib/cleanText";
import { findEmailProblem } from "../lib/findEmailProblem";
import { isFilled } from "../lib/isFilled";
import { isLastAdmin } from "../lib/isLastAdmin";
import { linkLogin } from "../lib/linkLogin";

const COLUMNS = "id, member_name, email, mobile_number, team_role, on_leave, created_at, updated_at";
const ROLES = ["sm_executive", "editor", "manager", "admin", "sales_manager", "sales_executive"];

// Old rows may still say "executive", which is now called "sm_executive"
const toTeamMember = (row) => ({ ...row, team_role: ROLES.includes(row.team_role) ? row.team_role : "sm_executive" });

// Why this team member can't be saved, or null when they can. The form shows this text in a toast
function findProblem({ member_name, email, team_role, on_leave }) {
  if (!isFilled(member_name)) return "Name is required.";
  if (!isFilled(email)) return "Email is required.";
  if (!ROLES.includes(team_role)) return "Pick a role from the list.";
  if (on_leave !== undefined && typeof on_leave !== "boolean") return "Pick on leave or not.";
  return null;
}

// The columns to save. When the form does not send on_leave, the database keeps what it has
function toColumns({ member_name, email, mobile_number, team_role, on_leave }) {
  return {
    member_name: member_name.trim(),
    email: cleanEmail(email),
    mobile_number: cleanText(mobile_number),
    team_role,
    on_leave,
  };
}

// Say what is wrong when saving failed. Only the email must be unique
function answerSaveError(error, res) {
  if (error.code !== "23505") throw error;
  res.status(409).json({ error: "A team member with this email already exists." });
}

// Get all team members, or only those in ?ids=a,b
export async function getTeamMembers(req, res) {
  const query = res.locals.supabase.from("dc_team_members").select(COLUMNS).order("member_name");

  if (req.query.ids !== undefined) {
    const ids = String(req.query.ids).split(",");
    if (!ids.every(isId)) return res.status(400).json({ error: "The request is not valid." });
    query.in("id", ids);
  }

  const { data } = await query.throwOnError();
  res.json(data.map(toTeamMember));
}

// Get the names of the admins. Clients use this too, so it sends no emails or phone numbers
export async function getAdminTeamMembers(_req, res) {
  const { data } = await res.locals.supabase
    .from("dc_team_members")
    .select("id, member_name")
    .eq("team_role", "admin")
    .order("member_name")
    .throwOnError();
  res.json(data);
}

// Get one team member
export async function getTeamMember(req, res) {
  const { data } = await res.locals.supabase
    .from("dc_team_members")
    .select(COLUMNS)
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json({ error: "Team member not found." });
  res.json(toTeamMember(data));
}

// Create a team member, and link the login with the same email
export async function createTeamMember(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const columns = toColumns(req.body);
  const emailProblem = await findEmailProblem(supabase, columns.email, "clients");
  if (emailProblem) return res.status(409).json({ error: emailProblem });

  const { data, error } = await supabase.from("dc_team_members").insert(columns).select(COLUMNS).single();
  if (error) return answerSaveError(error, res);

  await linkLogin(supabase, data.email);
  res.status(201).json(toTeamMember(data));
}

// Update a team member, and link the login with the same email
export async function updateTeamMember(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const columns = toColumns(req.body);
  const emailProblem = await findEmailProblem(supabase, columns.email, "clients");
  if (emailProblem) return res.status(409).json({ error: emailProblem });
  if (columns.team_role !== "admin" && (await isLastAdmin(supabase, req.params.id))) {
    return res.status(409).json({ error: "This is the only admin. Make someone else an admin first." });
  }

  const { data, error } = await supabase
    .from("dc_team_members")
    .update(columns)
    .eq("id", req.params.id)
    .select(COLUMNS)
    .maybeSingle();
  if (error) return answerSaveError(error, res);
  if (!data) return res.status(404).json({ error: "Team member not found." });

  await linkLogin(supabase, data.email);
  res.json(toTeamMember(data));
}
