import { findCrmSettingsProblem, toCrmSettingsColumns } from "../lib/crmSettingsColumns";
import { getAllRows } from "../lib/getAllRows";

const COLUMNS = "stage_config, fallback_owner_id, follow_up_offset_days, no_answer_nudge_attempts, cold_after_days";
const PICKLIST_COLUMNS = "id, type, key, label, sort_order, active, category";

// Get the CRM settings with the values of all picklists. The settings are null when their row is missing
export async function getCrmSettings(_req, res) {
  const { supabase } = res.locals;
  const [settings, picklists] = await Promise.all([
    supabase.from("crm_settings").select(COLUMNS).maybeSingle().throwOnError(),
    getAllRows(supabase.from("crm_picklists").select(PICKLIST_COLUMNS).order("sort_order").order("id")),
  ]);
  res.json({ settings: settings.data, picklists });
}

// Update the settings that were sent, and answer all of them. Each card of the page sends only its own
export async function updateCrmSettings(req, res) {
  const problem = findCrmSettingsProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { data } = await res.locals.supabase
    .from("crm_settings")
    .update(toCrmSettingsColumns(req.body))
    .eq("id", true)
    .select(COLUMNS)
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json({ error: "Only admins can change the CRM settings." });
  res.json(data);
}
