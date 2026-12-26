import { isFilled } from "../lib/isFilled";
import { getTeamMemberId } from "../lib/signedInUser";

const TABLE = "dc_task_saved_views";
const MAX_NAME_LENGTH = 60;

// Get the saved views of the task list, oldest first: the member's own and those that teammates share.
// The database hides the rest
export async function getTaskSavedViews(_req, res) {
  const { data } = await res.locals.supabase
    .from(TABLE)
    .select("id, name, query, shared, team_member_id")
    .order("created_at")
    .throwOnError();
  res.json(data);
}

// Save the filters of the list under a name. The query is the part of the page's address after the "?"
export async function createTaskSavedView(req, res) {
  const { name, query, shared } = req.body;
  if (!isFilled(name)) return res.status(400).json({ error: "View name is required." });
  if (name.trim().length > MAX_NAME_LENGTH) {
    return res.status(400).json({ error: `Use at most ${MAX_NAME_LENGTH} characters for the name.` });
  }
  if (typeof query !== "string") return res.status(400).json({ error: "The filters of this view are not valid." });

  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.status(403).json({ error: "Only team members can save views." });

  await res.locals.supabase
    .from(TABLE)
    .insert({ team_member_id: teamMemberId, name: name.trim(), query, shared: shared === true })
    .throwOnError();
  res.status(201).json({ success: true });
}

// Delete a saved view. The database lets only its owner, or who may update all tasks, do it
export async function deleteTaskSavedView(req, res) {
  const { data } = await res.locals.supabase.from(TABLE).delete().eq("id", req.params.id).select("id").throwOnError();
  if (!data.length) return res.status(404).json({ error: "This view was not found, or you can't delete it." });
  res.json({ success: true });
}
