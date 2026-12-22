import { DEV_PROJECT_STATUS_FILTER_OPTIONS } from "@/constants/projects/devProjectStatus";

// Texts, column widths (without and with the checkbox column) and columns of the development projects table
export const DEV_PROJECTS_TABLE = {
  title: "Development Projects",
  description: "Track client development work — environments, ETA, and team.",
  emptyMessage: "No development projects yet. Add a client first, then create a project.",
  selectAllLabel: "Select all development projects",
  statusOptions: DEV_PROJECT_STATUS_FILTER_OPTIONS,
  gridClass: "grid-cols-[minmax(0,1.3fr)_minmax(0,0.9fr)_minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,0.7fr)_minmax(0,4.5rem)_minmax(0,2.75rem)]",
  bulkGridClass: "grid-cols-[minmax(2.5rem,2.5rem)_minmax(0,1.3fr)_minmax(0,0.9fr)_minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,0.7fr)_minmax(0,4.5rem)_minmax(0,2.75rem)]",
  columns: [
    { label: "PROJECT" },
    { label: "CLIENT" },
    { label: "MANAGER" },
    { label: "PRODUCTION" },
    { label: "ETA" },
    { label: "STATUS" },
    { label: "ACTIONS", align: "right" },
  ],
};
