import { isId } from "../lib/checkId";
import { getAllRows } from "../lib/getAllRows";
import { getClientId } from "../lib/getClientId";
import { getTeamMemberId } from "../lib/getTeamMemberId";
import { isFilled } from "../lib/isFilled";

const COLUMNS = `id, body, created_at, author_team_member_id, author_client_id,
  author:team_members!author_team_member_id ( member_name ),
  author_client:clients!author_client_id ( client_name )`;
const NOT_VALID = { error: "The request is not valid." };
const NOT_FOUND = { error: "Message not found." };

const isIdList = (value) => Array.isArray(value) && value.every((id) => typeof id === "string" && isId(id));

// Why this message can't be saved, or null when it can. Mentions that were not sent are skipped
function findProblem({ body, mentioned_team_member_ids = [], mentioned_client_ids = [] }) {
  if (!isFilled(body)) return "Message cannot be empty.";
  if (!isIdList(mentioned_team_member_ids) || !isIdList(mentioned_client_ids)) return "Pick the people to mention from the list.";
  return null;
}

// Get the messages of a project (?project_id=), oldest first
export async function getProjectMessages(req, res) {
  const { project_id } = req.query;
  if (!isId(project_id)) return res.status(400).json(NOT_VALID);

  const query = res.locals.supabase
    .from("project_messages")
    .select(COLUMNS)
    .eq("sm_project_id", project_id)
    .order("created_at")
    .order("id");
  res.json(await getAllRows(query));
}

// Write a message. The author is the signed-in team member, else the signed-in client
export async function createProjectMessage(req, res) {
  const { project_id, body, mentioned_team_member_ids = [], mentioned_client_ids = [] } = req.body;
  if (!isId(project_id)) return res.status(400).json(NOT_VALID);
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const teamMemberId = await getTeamMemberId(res.locals);
  const clientId = teamMemberId ? null : await getClientId(res.locals);
  if (!teamMemberId && !clientId) {
    return res.status(403).json({ error: "Only team members and clients can write messages." });
  }

  const { supabase } = res.locals;
  const { data: project } = await supabase
    .from("sm_projects")
    .select("id")
    .eq("id", project_id)
    .maybeSingle()
    .throwOnError();
  if (!project) return res.status(404).json({ error: "Project not found." });

  const { data } = await supabase
    .from("project_messages")
    .insert({
      sm_project_id: project_id,
      author_team_member_id: teamMemberId,
      author_client_id: clientId,
      body: body.trim(),
      mentioned_team_member_ids,
      mentioned_client_ids,
    })
    .select(COLUMNS)
    .single()
    .throwOnError();
  res.status(201).json(data);
}

// Update the text and the mentions of a message, never its author or project. Row level security allows only one's own
export async function updateProjectMessage(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { body, mentioned_team_member_ids, mentioned_client_ids } = req.body;
  const { data } = await res.locals.supabase
    .from("project_messages")
    .update({ body: body.trim(), mentioned_team_member_ids, mentioned_client_ids })
    .eq("id", req.params.id)
    .select(COLUMNS)
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json(NOT_FOUND);
  res.json(data);
}

// Delete a message. Row level security allows one's own, and any for an admin
export async function deleteProjectMessage(req, res) {
  const { data } = await res.locals.supabase
    .from("project_messages")
    .delete()
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}
