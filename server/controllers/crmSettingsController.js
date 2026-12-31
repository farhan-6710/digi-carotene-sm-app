import { randomUUID } from "node:crypto";

import { isId } from "../lib/checkId";
import { getAllRows } from "../lib/getAllRows";
import { isFilled } from "../lib/isFilled";
import { LEAD_STAGES } from "../lib/leads/leadStages";
import { getOrganisationId } from "../lib/organisation";

const COLUMNS = "stage_config, fallback_owner_id, follow_up_offset_days, cold_after_days, is_form_on, form_token";
const PICKLIST_COLUMNS = "id, type, key, label, sort_order, active, category";

const isBetween = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

// Why these stages can't be saved, or null when they can. Every stage must be there once
function findStagesProblem(stages) {
  const keys = Array.isArray(stages) ? stages.map((stage) => stage?.key) : [];
  if (keys.length !== LEAD_STAGES.length || !LEAD_STAGES.every((key) => keys.includes(key))) {
    return "The list of stages is not complete. Reload the page and try again.";
  }
  if (!stages.every((stage) => isFilled(stage.label))) return "Every stage needs a label.";
  if (!stages.every((stage) => isBetween(stage.probability, 0, 100))) {
    return "Win chance must be a whole number from 0 to 100.";
  }
  if (!stages.every((stage) => typeof stage.visible === "boolean")) return "Pick for every stage if it shows on the Leads board.";
  return null;
}

// Why these settings can't be saved, or null when they can. A value that was not sent is skipped
function findProblem(settings) {
  const { stage_config, fallback_owner_id, follow_up_offset_days, cold_after_days, is_form_on } = settings;

  if (stage_config !== undefined) {
    const problem = findStagesProblem(stage_config);
    if (problem) return problem;
  }
  if (follow_up_offset_days !== undefined && !isBetween(follow_up_offset_days, 0, 30)) {
    return "Next follow-up must be 0–30 days.";
  }
  if (cold_after_days !== undefined && !isBetween(cold_after_days, 1, 90)) {
    return "Cold after must be 1–90 days.";
  }
  if (fallback_owner_id !== undefined && !isId(fallback_owner_id)) return "Pick a fallback owner from the list.";
  if (is_form_on !== undefined && typeof is_form_on !== "boolean") return "Switch the form on or off.";
  return null;
}

// The columns to save. A value that was not sent is undefined, and the database keeps what it has
function toColumns(settings) {
  return {
    stage_config: settings.stage_config?.map(({ key, label, visible, probability }) => ({
      key,
      label: label.trim(),
      visible,
      probability,
    })),
    follow_up_offset_days: settings.follow_up_offset_days,
    cold_after_days: settings.cold_after_days,
    fallback_owner_id: settings.fallback_owner_id,
    is_form_on: settings.is_form_on,
  };
}

// Get the CRM settings with the values of all picklists. The settings are null when their row is missing
export async function getCrmSettings(_req, res) {
  const { supabase } = res.locals;
  const [settings, picklists] = await Promise.all([
    supabase.from("dc_crm_settings").select(COLUMNS).maybeSingle().throwOnError(),
    getAllRows(supabase.from("dc_crm_picklists").select(PICKLIST_COLUMNS).order("sort_order").order("id")),
  ]);
  res.json({ settings: settings.data, picklists });
}

// Update the settings that were sent, and answer all of them. Each card of the page sends only its own
export async function updateCrmSettings(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });
  await saveSettings(toColumns(req.body), res);
}

// Give the public form a new link, and answer all settings. The old link stops working at once
export async function createFormLink(_req, res) {
  await saveSettings({ form_token: randomUUID() }, res);
}

async function saveSettings(columns, res) {
  const { supabase } = res.locals;
  const { data } = await supabase
    .from("dc_crm_settings")
    .update(columns)
    .eq("organisation_id", await getOrganisationId(supabase))
    .select(COLUMNS)
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json({ error: "You don't have permission to change the CRM settings." });
  res.json(data);
}
