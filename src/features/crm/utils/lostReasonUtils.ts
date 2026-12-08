import type { CrmPicklistItem } from "@/features/crm/types/settingsTypes";
import type { LeadStage } from "@/features/crm/types/types";

/** Reasons offered for the target closed stage; uncategorised ones are offered for both. */
export function lostReasonOptions(items: CrmPicklistItem[], stage: LeadStage | null) {
  return items
    .filter((item) => !item.category || item.category === "both" || !stage || item.category === stage)
    .map((item) => ({ value: item.key, label: item.label }));
}
