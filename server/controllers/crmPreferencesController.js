import { getTeamMemberId } from "../lib/getTeamMemberId";
import { isFilled } from "../lib/isFilled";

const TABLE = "crm_user_preferences";
const COLUMNS = "lead_columns, new_lead_assigned";

// What someone has who never saved anything. The columns of the table start with the same values
const DEFAULTS = { lead_columns: [], new_lead_assigned: true };

// Get the signed-in member's own CRM preferences
export async function getCrmPreferences(_req, res) {
  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.json(DEFAULTS);

  const { data } = await res.locals.supabase
    .from(TABLE)
    .select(COLUMNS)
    .eq("team_member_id", teamMemberId)
    .maybeSingle()
    .throwOnError();
  res.json(data ?? DEFAULTS);
}

// Save the signed-in member's own preferences, and answer all of them. What was not sent stays as it is
export async function updateCrmPreferences(req, res) {
  const { lead_columns, new_lead_assigned } = req.body;
  if (lead_columns !== undefined && !(Array.isArray(lead_columns) && lead_columns.every(isFilled))) {
    return res.status(400).json({ error: "Pick the columns from the list." });
  }
  if (new_lead_assigned !== undefined && typeof new_lead_assigned !== "boolean") {
    return res.status(400).json({ error: "Pick on or off." });
  }

  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.status(403).json({ error: "Only team members can save CRM preferences." });

  const { data } = await res.locals.supabase
    .from(TABLE)
    .upsert({ team_member_id: teamMemberId, lead_columns, new_lead_assigned }, { onConflict: "team_member_id" })
    .select(COLUMNS)
    .single()
    .throwOnError();
  res.json(data);
}
