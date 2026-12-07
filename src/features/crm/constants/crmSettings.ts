import { DEFAULT_NO_ANSWER_NUDGE } from "@/features/crm/constants/leadOutcomes";
import { DEFAULT_STAGE_CONFIG } from "@/features/crm/constants/leadStages";
import type { CrmPicklistType, CrmSettings } from "@/features/crm/types/settingsTypes";

/** Used until `crm_settings` loads (or if migration 104 has not run yet). */
export const DEFAULT_CRM_SETTINGS: CrmSettings = {
  stage_config: DEFAULT_STAGE_CONFIG,
  fallback_owner_id: null,
  follow_up_offset_days: 1,
  no_answer_nudge_attempts: DEFAULT_NO_ANSWER_NUDGE,
};

export const CRM_PICKLIST_TYPE_LABELS: Record<CrmPicklistType, string> = {
  source: "Sources",
  industry: "Industries",
  service: "Services",
  city: "Cities",
  lost_reason: "Lost reasons",
};

export const CRM_PICKLIST_TYPES: CrmPicklistType[] = [
  "lost_reason",
  "source",
  "industry",
  "service",
  "city",
];

/** "Spam/Junk" key used when a lead moves to Junk without a chosen reason. */
export const JUNK_LOST_REASON = "spam_junk";
export const OTHER_LOST_REASON = "other";
