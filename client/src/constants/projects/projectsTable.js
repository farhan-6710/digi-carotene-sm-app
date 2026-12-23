import { PROJECT_STATUS_FILTER_OPTIONS } from "@/constants/shared/activeStatusFilter";

// Texts, column widths (without and with the checkbox column) and columns of the social media projects table
export const PROJECTS_TABLE = {
  title: "Social Media Projects",
  description: "Each SM project belongs to a client and has its own social accounts and team.",
  emptyMessage: "No social media projects found. Add a client first, then create your first project.",
  selectAllLabel: "Select all projects",
  statusOptions: PROJECT_STATUS_FILTER_OPTIONS,
  gridClass: "grid-cols-[minmax(0,1.2fr)_minmax(0,0.85fr)_minmax(0,0.85fr)_minmax(9.75rem,1.2fr)_minmax(0,0.55fr)_minmax(0,4.5rem)_minmax(0,2.75rem)]",
  bulkGridClass: "grid-cols-[minmax(2.5rem,2.5rem)_minmax(0,1.2fr)_minmax(0,0.85fr)_minmax(0,0.85fr)_minmax(9.75rem,1.2fr)_minmax(0,0.55fr)_minmax(0,4.5rem)_minmax(0,2.75rem)]",
  columns: [
    { label: "Project" },
    { label: "Client" },
    { label: "Manager" },
    { label: "Socials" },
    { label: "ETA" },
    { label: "Status" },
    { label: "Actions", align: "right" },
  ],
};
