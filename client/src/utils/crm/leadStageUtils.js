import { CLOSED_STAGES, DEFAULT_STAGE_CONFIG, LOST_STAGES, VALUE_REQUIRED_STAGES } from "@/constants/crm/leadStages";

export function isClosedStage(stage) {
  return CLOSED_STAGES.includes(stage);
}

export function isOpenStage(stage) {
  return !isClosedStage(stage);
}

export function needsLostReason(stage) {
  return LOST_STAGES.includes(stage);
}

export function needsExpectedValue(stage) {
  return VALUE_REQUIRED_STAGES.includes(stage);
}

// Converted leads stay Won (enforced in the DB too)
export function canLeaveStage(lead) {
  return !(lead.stage === "won" && lead.converted_client_id);
}

// What the user still has to fill in before moving to `stage`. Mirrors the `leads_before_write` trigger so the modal
// asks first
export function missingStageFields(lead, stage) {
  return {
    lostReason: needsLostReason(stage),
    expectedValue: needsExpectedValue(stage) && lead.expected_value_monthly === null,
  };
}

// Settings may store a partial or old list. Always return all 11 stages: saved ones in saved order, then any missing
// ones with default labels
export function resolveStageConfig(saved) {
  const valid = (saved ?? []).flatMap((item) => {
    const def = DEFAULT_STAGE_CONFIG.find((entry) => entry.key === item.key);
    return def ? [{ ...def, ...item }] : [];
  });
  const missing = DEFAULT_STAGE_CONFIG.filter(
    (def) => !valid.some((item) => item.key === def.key),
  );
  return [...valid, ...missing];
}

// Whole days since the lead entered its current stage
export function daysInStage(stageChangedAt, now = new Date()) {
  const diff = now.getTime() - new Date(stageChangedAt).getTime();
  return Math.max(0, Math.floor(diff / 86_400_000));
}

// Reasons offered for the target closed stage; uncategorised ones are offered for both
export function lostReasonOptions(items, stage) {
  return items
    .filter((item) => !item.category || item.category === "both" || !stage || item.category === stage)
    .map((item) => ({ value: item.key, label: item.label }));
}
