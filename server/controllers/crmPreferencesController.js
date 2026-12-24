import { isFilled } from "../lib/isFilled";
import { getTeamMemberId } from "../lib/signedInUser";

const TABLE = "dc_crm_user_preferences";
const COLUMNS = "lead_columns";

// What someone has who never saved anything. The table starts with the same value
const DEFAULTS = { lead_columns: [] };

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

// Save the signed-in member's own preferences, and answer them
export async function updateCrmPreferences(req, res) {
  const { lead_columns } = req.body;
  if (!Array.isArray(lead_columns) || !lead_columns.every(isFilled)) {
    return res.status(400).json({ error: "Pick the columns from the list." });
  }

  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.status(403).json({ error: "Only team members can save CRM preferences." });

  const { data } = await res.locals.supabase
    .from(TABLE)
    .upsert({ team_member_id: teamMemberId, lead_columns }, { onConflict: "team_member_id" })
    .select(COLUMNS)
    .single()
    .throwOnError();
  res.json(data);
}
