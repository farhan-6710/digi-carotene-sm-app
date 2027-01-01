// Column widths, without and with the checkbox column
export const CLIENTS_TABLE_GRID_CLASS =
  "grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,0.8fr)]";
export const CLIENTS_TABLE_BULK_GRID_CLASS =
  "grid-cols-[2.5rem_minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,0.8fr)]";

export const CLIENTS_TABLE_COLUMNS = [
  { label: "Client" },
  { label: "Account owner" },
  { label: "Monthly retainer", align: "right" },
  { label: "Renewal date" },
  { label: "Status" },
];

// The title of the table, by the status filter
export const CLIENTS_TABLE_TITLES = {
  active: "Active clients",
  inactive: "Inactive clients",
  all: "All clients",
};
