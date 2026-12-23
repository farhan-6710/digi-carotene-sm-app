// Texts, column widths (without and with the checkbox column) and columns of the production plans table
export const PRODUCTION_PLANS_TABLE = {
  title: "Production Plans",
  description: "Client production schedules and deliverable targets.",
  emptyMessage: "No production plans yet.",
  gridClass: "grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.2fr)_5rem]",
  bulkGridClass: "grid-cols-[minmax(2.5rem,2.5rem)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.2fr)_5rem]",
  columns: [
    { label: "Plan" },
    { label: "Client" },
    { label: "Shoot date" },
    { label: "Deliverables" },
    { label: "Actions", align: "right" },
  ],
};
