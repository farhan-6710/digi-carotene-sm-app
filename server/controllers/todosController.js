import { cleanText } from "../lib/cleanText";
import { isDate } from "../lib/dates";
import { getAllRows } from "../lib/getAllRows";
import { isFilled } from "../lib/isFilled";
import { getTeamMemberId } from "../lib/signedInUser";

const COLUMNS = "id, title, description, eta_date, eta_time, status";
const STATUSES = ["pending", "in_progress", "completed"];
const TIME_PATTERN = /^\d{1,2}:\d{2} (AM|PM)$/;

// Why these values can't be saved, or null when they can. A value that was not sent is skipped
function findProblem({ title, eta_date, eta_time, status }) {
  if (title !== undefined && !isFilled(title)) return "To-do name is required.";
  if (eta_date !== undefined && !isDate(eta_date)) return "Pick a due date.";
  if (eta_time !== undefined && !TIME_PATTERN.test(eta_time)) return "Pick a due time.";
  if (status !== undefined && !STATUSES.includes(status)) return "Pick a status from the list.";
  return null;
}

// The columns to save. A value that was not sent is undefined, and the database keeps what it has
function toColumns({ title, description, eta_date, eta_time, status }) {
  return {
    title: title?.trim(),
    description: description === undefined ? undefined : cleanText(description),
    eta_date,
    eta_time,
    status,
  };
}

// Get the signed-in member's own to-dos, the first deadline on top
export async function getTodos(_req, res) {
  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.json([]);

  const query = res.locals.supabase
    .from("dc_team_todos")
    .select(COLUMNS)
    .eq("team_member_id", teamMemberId)
    .order("eta_date")
    .order("eta_time")
    .order("id");
  res.json(await getAllRows(query));
}

// Create a to-do for the signed-in member
export async function createTodo(req, res) {
  // A new to-do needs these three, so a missing one counts as empty
  const problem = findProblem({ title: null, eta_date: null, eta_time: null, ...req.body });
  if (problem) return res.status(400).json({ error: problem });

  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.status(403).json({ error: "Only team members can add to-dos." });

  const { data } = await res.locals.supabase
    .from("dc_team_todos")
    .insert({ ...toColumns(req.body), team_member_id: teamMemberId })
    .select(COLUMNS)
    .single()
    .throwOnError();
  res.status(201).json(data);
}

// Update a to-do. Row level security allows only the member's own
export async function updateTodo(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { data } = await res.locals.supabase
    .from("dc_team_todos")
    .update(toColumns(req.body))
    .eq("id", req.params.id)
    .select(COLUMNS)
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json({ error: "To-do not found." });
  res.json(data);
}

// Delete a to-do
export async function deleteTodo(req, res) {
  const { data } = await res.locals.supabase
    .from("dc_team_todos")
    .delete()
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json({ error: "To-do not found." });
  res.json({ success: true });
}
