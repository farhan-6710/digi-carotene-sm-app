import type { ConvertProjectType } from "@/features/crm/types/leadActionTypes";

export const CONVERT_NO_OWNER = "none";

export const CONVERT_PROJECT_TYPES: { value: ConvertProjectType; label: string }[] = [
  { value: "social", label: "Social media" },
  { value: "ads", label: "Ads" },
  { value: "website", label: "Website" },
];
