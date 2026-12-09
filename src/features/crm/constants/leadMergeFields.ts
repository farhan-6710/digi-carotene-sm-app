/** Merge dialog field keys → human labels (E5-S6). */
export const LEAD_MERGE_FIELD_LABELS = {
  name: "Name",
  company: "Company",
  phone: "Phone",
  email: "Email",
  website: "Website",
  source: "Source",
  city: "City",
  industry: "Industry",
} as const;

export type LeadMergeField = keyof typeof LEAD_MERGE_FIELD_LABELS;

export const LEAD_MERGE_FIELDS = Object.keys(LEAD_MERGE_FIELD_LABELS) as LeadMergeField[];
