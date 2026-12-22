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
};

export const LEAD_MERGE_FIELDS = Object.keys(LEAD_MERGE_FIELD_LABELS);

/** The name of merging leads, so the dialog around the form knows that it is busy. */
export const MERGE_LEADS = ["merge-leads"];
