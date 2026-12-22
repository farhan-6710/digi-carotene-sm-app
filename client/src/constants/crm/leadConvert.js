export const CONVERT_NO_OWNER = "none";

export const CONVERT_PROJECT_TYPES = [
  { value: "social", label: "Social media" },
  { value: "ads", label: "Ads" },
  { value: "website", label: "Website" },
];

/** Inputs at the top of the Convert to client dialog. */
export const CONVERT_TEXT_FIELDS = [
  { field: "name", label: "Client name", type: "text" },
  { field: "email", label: "Email", type: "text" },
  { field: "retainer", label: "Retainer (₹ / month)", type: "number" },
];

/** The name of converting a lead, so the dialog around the form knows that it is busy. */
export const CONVERT_LEAD = ["convert-lead"];
