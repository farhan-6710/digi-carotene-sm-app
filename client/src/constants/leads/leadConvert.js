export const CONVERT_NO_OWNER = "none";

export const CONVERT_PROJECT_TYPES = [
  { value: "social", label: "Social media" },
  { value: "ads", label: "Ads" },
  { value: "website", label: "Website" },
];

// The first fields of the form that makes a client of a lead
export const CONVERT_TEXT_FIELDS = [
  { field: "name", label: "Client name", type: "text" },
  { field: "email", label: "Email", type: "email" },
  { field: "retainer", label: "Monthly retainer (₹)", type: "number" },
];
