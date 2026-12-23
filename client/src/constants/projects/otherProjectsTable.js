import { PROJECT_STATUS_FILTER_OPTIONS } from "@/constants/shared/activeStatusFilter";

// Texts, column widths (without and with the checkbox column) and columns of the other projects table
export const OTHER_PROJECTS_TABLE = {
  title: "Other Projects",
  description: "Track non–social-media and non-development client work.",
  emptyMessage: "No other projects yet. Add a client first, then create a project.",
  selectAllLabel: "Select all other projects",
  statusOptions: PROJECT_STATUS_FILTER_OPTIONS,
  gridClass: "grid-cols-[minmax(0,1.3fr)_minmax(0,0.9fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_minmax(0,0.7fr)_minmax(0,4.5rem)_minmax(0,2.75rem)]",
  bulkGridClass: "grid-cols-[minmax(2.5rem,2.5rem)_minmax(0,1.3fr)_minmax(0,0.9fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_minmax(0,0.7fr)_minmax(0,4.5rem)_minmax(0,2.75rem)]",
  columns: [
    { label: "PROJECT" },
    { label: "CLIENT" },
    { label: "MANAGER" },
    { label: "START" },
    { label: "ETA" },
    { label: "STATUS" },
    { label: "ACTIONS", align: "right" },
  ],
};
