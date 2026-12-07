import { LEAD_MERGE_FIELDS } from "@/features/crm/constants/leadMergeFields";
import type { Lead } from "@/features/crm/types/types";

/** The winning value per field; picking the other phone also takes its E.164 form. */
export function buildMergeFields(lead: Lead, other: Lead, picked: Record<string, string>): Record<string, string | null> {
  const fields: Record<string, string | null> = {};
  for (const field of LEAD_MERGE_FIELDS) {
    const choice = picked[field] === "other" ? other[field] : lead[field];
    fields[field] = typeof choice === "string" ? choice : null;
  }
  if (other.phone_e164 && picked.phone === "other") fields.phone_e164 = other.phone_e164;
  return fields;
}
