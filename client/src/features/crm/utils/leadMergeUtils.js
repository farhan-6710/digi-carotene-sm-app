import { LEAD_MERGE_FIELDS } from "@/features/crm/constants/leadMergeFields";

/** The winning value per field; picking the other phone also takes its E.164 form. */
export function buildMergeFields(lead, other, picked) {
  const fields = {};
  for (const field of LEAD_MERGE_FIELDS) {
    const choice = picked[field] === "other" ? other[field] : lead[field];
    fields[field] = typeof choice === "string" ? choice : null;
  }
  if (other.phone_e164 && picked.phone === "other") fields.phone_e164 = other.phone_e164;
  return fields;
}
