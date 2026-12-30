import { isId, isIdList } from "../lib/checkId";
import { emailAboutComment, emailNewMentions, getMentions } from "../lib/emails/commentEmails";
import { getAllRows } from "../lib/getAllRows";
import { isFilled } from "../lib/isFilled";
import { getClientId, getTeamMemberId } from "../lib/signedInUser";
import { tellOrganisation } from "../lib/tellOrganisation";

const COLUMNS = `id, body, created_at, edited_at, deleted_at, parent_comment_id, author_team_member_id, author_client_id,
  author:dc_team_members!author_team_member_id ( member_name ),
  author_client:dc_clients!author_client_id ( client_name )`;
const NOT_FOUND = { error: "Comment not found." };

// The text of a deleted comment stays in the database, and never leaves the server
const toComment = (row) => (row.deleted_at ? { ...row, body: "" } : row);

// Why this comment can't be saved, or null when it can. Mentions that were not sent are skipped
function findProblem({ body, mentioned_team_member_ids = [], mentioned_client_ids = [] }) {
  if (!isFilled(body)) return "Comment cannot be empty.";
  if (!isIdList(mentioned_team_member_ids) || !isIdList(mentioned_client_ids)) return "Pick the people to mention from the list.";
  return null;
}

// Get the comments of a task, oldest first. The database decides who may read them
export async function getTaskComments(req, res) {
  const query = res.locals.supabase
    .from("dc_task_comments")
    .select(COLUMNS)
    .eq("task_id", req.params.id)
    .order("created_at")
    .order("id");
  res.json((await getAllRows(query)).map(toComment));
}

// Write a comment, or a reply with parent_comment_id. The author is the signed-in team member, else the signed-in client
export async function createTaskComment(req, res) {
  const { body, parent_comment_id = null, mentioned_team_member_ids = [], mentioned_client_ids = [] } = req.body;
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });
  if (parent_comment_id !== null && !isId(parent_comment_id)) return res.status(404).json(NOT_FOUND);

  const teamMemberId = await getTeamMemberId(res.locals);
  const clientId = teamMemberId ? null : await getClientId(res.locals);
  if (!teamMemberId && !clientId) {
    return res.status(403).json({ error: "Only team members and clients can write comments." });
  }

  const { supabase } = res.locals;
  const task_id = req.params.id;
  const { data: task } = await supabase.from("dc_tasks").select("id").eq("id", task_id).maybeSingle().throwOnError();
  if (!task) return res.status(404).json({ error: "Task not found." });

  // Replies are one level deep: a reply belongs to a comment of this task that is not a reply itself
  let repliedToId = null;
  if (parent_comment_id) {
    const { data: parent } = await supabase
      .from("dc_task_comments")
      .select("id, author_team_member_id")
      .eq("id", parent_comment_id)
      .eq("task_id", task_id)
      .is("parent_comment_id", null)
      .maybeSingle()
      .throwOnError();
    if (!parent) return res.status(404).json(NOT_FOUND);
    repliedToId = parent.author_team_member_id;
  }

  const { data } = await supabase
    .from("dc_task_comments")
    .insert({
      task_id,
      author_team_member_id: teamMemberId,
      author_client_id: clientId,
      body: body.trim(),
      parent_comment_id,
      mentioned_team_member_ids,
      mentioned_client_ids,
    })
    .select(COLUMNS)
    .single()
    .throwOnError();
  tellOrganisation(res.locals, "tasks-changed");
  emailAboutComment(res.locals, { commentId: data.id, task_id, mentioned_team_member_ids, repliedToId });
  res.status(201).json(data);
}

// Update the text and the mentions of a comment. Row level security allows one's own, and any for who may update all tasks
export async function updateTaskComment(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { body, mentioned_team_member_ids, mentioned_client_ids } = req.body;
  const before = await getMentions(res.locals.supabase, req.params.id);
  const { data } = await res.locals.supabase
    .from("dc_task_comments")
    .update({ body: body.trim(), mentioned_team_member_ids, mentioned_client_ids, edited_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .is("deleted_at", null)
    .select(COLUMNS)
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json(NOT_FOUND);
  tellOrganisation(res.locals, "tasks-changed");
  emailNewMentions(res.locals, data.id, before, mentioned_team_member_ids);
  res.json(data);
}

// Delete a comment. The row stays, so its replies keep their place. The same people as for a change may do it
export async function deleteTaskComment(req, res) {
  const { data } = await res.locals.supabase
    .from("dc_task_comments")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .is("deleted_at", null)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  tellOrganisation(res.locals, "tasks-changed");
  res.json({ success: true });
}
