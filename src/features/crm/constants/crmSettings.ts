import { DEFAULT_NO_ANSWER_NUDGE } from "@/features/crm/constants/leadOutcomes";
import { DEFAULT_STAGE_CONFIG } from "@/features/crm/constants/leadStages";
import type { CrmConfigData, CrmPicklistType, CrmSettings } from "@/features/crm/types/settingsTypes";

/** Used until `crm_settings` loads (or if migration 104 has not run yet). */
export const DEFAULT_CRM_SETTINGS: CrmSettings = {
  stage_config: DEFAULT_STAGE_CONFIG,
  fallback_owner_id: null,
  follow_up_offset_days: 1,
  no_answer_nudge_attempts: DEFAULT_NO_ANSWER_NUDGE,
  cold_after_days: 14,
};

/** Config shown while the first load is in flight. */
export const EMPTY_CRM_CONFIG: CrmConfigData = { picklists: [], settings: DEFAULT_CRM_SETTINGS };

export const CRM_PICKLIST_TYPE_LABELS: Record<CrmPicklistType, string> = {
  source: "Sources",
  industry: "Industries",
  service: "Services",
  city: "Cities",
  lost_reason: "Lost reasons",
};

export const CRM_PICKLIST_DESCRIPTIONS: Record<CrmPicklistType, string> = {
  source: "Where leads come from. The channel decides how a source counts in reports.",
  lost_reason: "Asked when a lead is marked Lost or Junk.",
  service: "What a lead can be interested in. Switched-off values stay on existing leads.",
  industry: "The kind of business a lead runs. Switched-off values stay on existing leads.",
  city: "Where leads are based. Switched-off values stay on existing leads.",
};

/** Second dropdown of a list row; the first option is the default for new values. */
export const CRM_PICKLIST_CATEGORIES: Partial<Record<CrmPicklistType, { value: string; label: string }[]>> = {
  source: [
    { value: "inbound", label: "Inbound" },
    { value: "outbound", label: "Outbound" },
    { value: "referral", label: "Referral" },
  ],
  lost_reason: [
    { value: "both", label: "Both" },
    { value: "lost", label: "Lost" },
    { value: "junk", label: "Junk" },
  ],
};

export const OTHER_LOST_REASON = "other";
