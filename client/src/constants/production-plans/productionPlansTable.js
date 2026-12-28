// Column widths, without and with the check box, and columns of the list of production plans
export const PRODUCTION_PLANS_TABLE = {
  gridClass: "grid-cols-[minmax(0,1.5fr)_minmax(0,0.8fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,1.1fr)]",
  bulkGridClass:
    "grid-cols-[2.5rem_minmax(0,1.5fr)_minmax(0,0.8fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,1.1fr)]",
  columns: [
    { label: "Plan" },
    { label: "Shoot date" },
    { label: "Progress" },
    { label: "Waiting for" },
    { label: "Deliverables" },
  ],
};
