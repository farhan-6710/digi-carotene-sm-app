import { isFilled } from "../lib/isFilled";
import { getTeamMemberId } from "../lib/signedInUser";

const TABLE = "dc_crm_saved_views";

// Get the signed-in member's own saved views of the lead list, oldest first. The database hides those of others
export async function getLeadSavedViews(_req, res) {
  const { data } = await res.locals.supabase
    .from(TABLE)
    .select("id, name, query")
    .order("created_at")
    .throwOnError();
  res.json(data);
}

// Save the filters of the list under a name. The query is the part of the page's address after the "?"
export async function createLeadSavedView(req, res) {
  const { name, query } = req.body;
  if (!isFilled(name)) return res.status(400).json({ error: "View name is required." });
  if (typeof query !== "string") return res.status(400).json({ error: "The filters of this view are not valid." });

  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.status(403).json({ error: "Only team members can save views." });

  await res.locals.supabase.from(TABLE).insert({ team_member_id: teamMemberId, name: name.trim(), query }).throwOnError();
  res.status(201).json({ success: true });
}

// Delete a saved view
export async function deleteLeadSavedView(req, res) {
  const { data } = await res.locals.supabase
    .from(TABLE)
    .delete()
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json({ error: "This view was not found." });
  res.json({ success: true });
}
