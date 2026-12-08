import {
  CLOSED_STAGES,
  DEFAULT_STAGE_CONFIG,
  LOST_STAGES,
  VALUE_REQUIRED_STAGES,
} from "@/features/crm/constants/leadStages";
import type { Lead, LeadStage } from "@/features/crm/types/types";
import type { StageConfigItem } from "@/features/crm/types/settingsTypes";

export function isClosedStage(stage: LeadStage): boolean {
  return CLOSED_STAGES.includes(stage);
}

export function isOpenStage(stage: LeadStage): boolean {
  return !isClosedStage(stage);
}

export function needsLostReason(stage: LeadStage): boolean {
  return LOST_STAGES.includes(stage);
}

export function needsExpectedValue(stage: LeadStage): boolean {
  return VALUE_REQUIRED_STAGES.includes(stage);
}

/** Converted leads stay Won (enforced in the DB too). */
export function canLeaveStage(lead: Pick<Lead, "stage" | "converted_client_id">): boolean {
  return !(lead.stage === "won" && lead.converted_client_id);
}

/**
 * What the user still has to fill in before moving to `stage`.
 * Mirrors the `leads_before_write` trigger so the modal asks first.
 */
export function missingStageFields(
  lead: Pick<Lead, "expected_value_monthly">,
  stage: LeadStage,
): { lostReason: boolean; expectedValue: boolean } {
  return {
    lostReason: needsLostReason(stage),
    expectedValue: needsExpectedValue(stage) && lead.expected_value_monthly === null,
  };
}

/**
 * Settings may store a partial or old list. Always return all 11 stages:
 * saved ones in saved order, then any missing ones with default labels.
 */
export function resolveStageConfig(saved: StageConfigItem[] | null | undefined): StageConfigItem[] {
  const valid = (saved ?? []).flatMap((item) => {
    const def = DEFAULT_STAGE_CONFIG.find((entry) => entry.key === item.key);
    return def ? [{ ...def, ...item }] : [];
  });
  const missing = DEFAULT_STAGE_CONFIG.filter(
    (def) => !valid.some((item) => item.key === def.key),
  );
  return [...valid, ...missing];
}

/** Whole days since the lead entered its current stage. */
export function daysInStage(stageChangedAt: string, now: Date = new Date()): number {
  const diff = now.getTime() - new Date(stageChangedAt).getTime();
  return Math.max(0, Math.floor(diff / 86_400_000));
}
