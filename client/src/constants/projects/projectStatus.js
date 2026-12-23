import { PROJECT_STATUS_FILTER_OPTIONS } from "@/constants/shared/activeStatusFilter";

// Only development projects can be completed. The other kinds are active or inactive
export const PROJECT_STATUS_LABELS = { active: "Active", inactive: "Inactive", completed: "Completed" };

export const DEV_PROJECT_STATUS_FILTER_OPTIONS = [
  ...PROJECT_STATUS_FILTER_OPTIONS,
  { value: "completed", label: PROJECT_STATUS_LABELS.completed },
];
