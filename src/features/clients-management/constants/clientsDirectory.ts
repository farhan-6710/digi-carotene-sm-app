import type { DirectoryTableColumn } from "@/shared/types/components";

export const CLIENTS_DIRECTORY_GRID_CLASS = "grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_minmax(0,0.5fr)]";
export const CLIENTS_DIRECTORY_ROW_GRID_CLASS = "grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_minmax(0,0.5fr)]";

export const CLIENTS_DIRECTORY_BULK_GRID_CLASS = "grid-cols-[minmax(2.5rem,2.5rem)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_minmax(0,0.5fr)]";
export const CLIENTS_DIRECTORY_BULK_ROW_GRID_CLASS = "grid-cols-[minmax(2.5rem,2.5rem)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_minmax(0,0.5fr)]";

/** Wide enough for 9 columns; the table scrolls horizontally on small screens. */
export const CLIENTS_DIRECTORY_MIN_WIDTH_PX = 1100;

export const clientsDirectoryColumns: DirectoryTableColumn[] = [
  { label: "CLIENT NAME" },
  { label: "PRIMARY CONTACT PERSON" },
  { label: "MOBILE NUMBER" },
  { label: "WEBSITE" },
  { label: "ACCOUNT OWNER" },
  { label: "RETAINER" },
  { label: "RENEWAL" },
  { label: "STATUS" },
  { label: "ACTIONS", align: "right" },
];

export const clientsDirectoryConfig = {
  title: "Clients Directory",
  description:
    "Company registry for portal access. Social accounts live on projects.",
  gridClass: CLIENTS_DIRECTORY_GRID_CLASS,
  columns: clientsDirectoryColumns,
  emptyMessage:
    'No clients found. Click "Add Client" to register your first client.',
} as const;
