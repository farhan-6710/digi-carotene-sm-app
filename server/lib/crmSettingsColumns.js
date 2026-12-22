import { isId } from "./checkId";
import { isFilled } from "./isFilled";

// The stages of a lead. Their keys never change: leads and reports hold them. The app has the same list
const STAGES = [
  "new",
  "attempting",
  "contacted",
  "nurture",
  "qualified",
  "meeting",
  "proposal_sent",
  "negotiation",
  "won",
  "lost",
  "junk",
];

const isBetween = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

// Why these stages can't be saved, or null when they can. Every stage must be there once
function findStagesProblem(stages) {
  const keys = Array.isArray(stages) ? stages.map((stage) => stage?.key) : [];
  if (keys.length !== STAGES.length || !STAGES.every((key) => keys.includes(key))) {
    return "The list of stages is not complete. Reload the page and try again.";
  }
  if (!stages.every((stage) => isFilled(stage.label))) return "Every stage needs a label.";
  if (!stages.every((stage) => isBetween(stage.probability, 0, 100))) {
    return "Win % must be a whole number from 0 to 100.";
  }
  if (!stages.every((stage) => typeof stage.visible === "boolean")) return "Pick for every stage if it is on the board.";
  return null;
}

// Why these settings can't be saved, or null when they can. A value that was not sent is skipped
export function findCrmSettingsProblem(settings) {
  const { stage_config, fallback_owner_id } = settings;
  const { follow_up_offset_days, no_answer_nudge_attempts, cold_after_days } = settings;

  if (stage_config !== undefined) {
    const problem = findStagesProblem(stage_config);
    if (problem) return problem;
  }
  if (follow_up_offset_days !== undefined && !isBetween(follow_up_offset_days, 0, 30)) {
    return "Default next-step offset must be 0–30 days.";
  }
  if (no_answer_nudge_attempts !== undefined && !isBetween(no_answer_nudge_attempts, 1, 10)) {
    return "No-answer attempts must be 1–10.";
  }
  if (cold_after_days !== undefined && !isBetween(cold_after_days, 1, 90)) {
    return "Days before a lead goes cold must be 1–90.";
  }
  if (fallback_owner_id !== undefined && !isId(fallback_owner_id)) return "Pick a fallback owner from the list.";
  return null;
}

// The columns to save. A value that was not sent is undefined, and the database keeps what it has
export function toCrmSettingsColumns(settings) {
  return {
    stage_config: settings.stage_config?.map(({ key, label, visible, probability }) => ({
      key,
      label: label.trim(),
      visible,
      probability,
    })),
    follow_up_offset_days: settings.follow_up_offset_days,
    no_answer_nudge_attempts: settings.no_answer_nudge_attempts,
    cold_after_days: settings.cold_after_days,
    fallback_owner_id: settings.fallback_owner_id,
  };
}
