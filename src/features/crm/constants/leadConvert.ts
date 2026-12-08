import type { ConvertProjectType } from "@/features/crm/types/leadActionTypes";

export const CONVERT_NO_OWNER = "none";

export const CONVERT_PROJECT_TYPES: { value: ConvertProjectType; label: string }[] = [
  { value: "social", label: "Social media" },
  { value: "ads", label: "Ads" },
  { value: "website", label: "Website" },
];

/** Plain text inputs at the top of the Convert to client dialog. */
export const CONVERT_TEXT_FIELDS = [
  { field: "name", label: "Client name" },
  { field: "email", label: "Email" },
  { field: "retainer", label: "Retainer (₹ / month)" },
] as const;
